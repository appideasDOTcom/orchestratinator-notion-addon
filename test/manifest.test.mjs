// The add-on has no code. What can be held here is its manifest, against the
// names in notion-names.json, and its README's promises. Rows that break a copy
// of the manifest, or a list, show that the check fails and not only passes.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const shipped = path.join(here, '..', 'addon');
const namesFile = path.join(here, 'notion-names.json');
const manifest = () => JSON.parse(readFileSync(path.join(shipped, 'addon.json'), 'utf8'));
const names = JSON.parse(readFileSync(namesFile, 'utf8')).tools;
const copy = mkdtempSync(path.join(tmpdir(), 'notion-manifest-'));
after(() => rmSync(copy, { recursive: true, force: true }));

const check = (folder, ...lists) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(here, 'check-names.mjs'), folder, ...(lists.length ? lists : [namesFile])], { encoding: 'utf8' });
  return { status, said: stdout + stderr };
};

// Changes a copy of the shipped manifest and gives what the check says of it.
const broken = (change) => {
  const changed = manifest();
  change(changed.server);
  assert.notDeepEqual(changed, manifest(), 'the change changed nothing');
  writeFileSync(path.join(copy, 'addon.json'), JSON.stringify(changed));
  return check(copy);
};
const conditional = (server, tool) => server.everyday.find((entry) => entry.tool === tool);
const everydayNames = (server) => server.everyday.map((entry) => (typeof entry === 'string' ? entry : entry.tool));

test('the manifest names only tools Notion has, and asks where it was decided to', () => {
  const { status, said } = check(shipped);
  assert.equal(status, 0, said);
  assert.match(said, new RegExp(`^${manifest().server.tools.length} tools\\. Nothing wrong\\.$`, 'm'));
});

test('a tool that is not in the list fails the check', () => {
  const { status, said } = broken((server) => { server.tools[2] = 'notion-fetsh'; server.everyday[2] = 'notion-fetsh'; });
  assert.equal(status, 1);
  assert.match(said, /WRONG {2}notion-fetsh is not in the list/);
});

test('a tool that runs without asking and is not offered fails the check', () => {
  const { status, said } = broken((server) => { server.everyday.push('notion-delete-pages'); });
  assert.equal(status, 1);
  assert.match(said, /notion-delete-pages runs without asking and is not in server\.tools/);
});

test('a misspelt argument in unless fails the check', () => {
  const { status, said } = broken((server) => { conditional(server, 'notion-update-page').unless[0] = 'allow_deletion'; });
  assert.equal(status, 1);
  assert.match(said, /notion-update-page takes no argument "allow_deletion"/);
});

for (const argument of conditional(manifest().server, 'notion-update-page')?.unless ?? []) {
  test(`notion-update-page without ${argument} in unless fails the check`, () => {
    const { status, said } = broken((server) => {
      const entry = conditional(server, 'notion-update-page');
      entry.unless = entry.unless.filter((name) => name !== argument);
    });
    assert.equal(status, 1);
    assert.ok(said.includes(`notion-update-page runs without asking when given "${argument}"`), said);
  });
}

test('a required argument in unless fails the check', () => {
  const { status, said } = broken((server) => { conditional(server, 'notion-update-page').unless.push('command'); });
  assert.equal(status, 1);
  assert.match(said, /"command" is required, so it always asks/);
});

// The tools that ask at every call, and why the manifest leaves them out of everyday.
// notion-create-pages is here because a new page can be a Skill, which Notion turns on at once.
const ALWAYS = [
  'notion-create-pages',
  'notion-move-pages',
  'notion-create-database',
  'notion-update-data-source',
  'notion-create-view',
  'notion-update-view',
];

test('a tool decided to ask every time is not among those that run without asking', () => {
  assert.deepEqual(names.filter((tool) => tool.everyday === false).map((tool) => tool.name), ALWAYS);
  assert.deepEqual(everydayNames(manifest().server).filter((name) => ALWAYS.includes(name)), []);
});

test('every tool offered runs without asking, but for those decided to ask every time', () => {
  const { everyday, tools } = manifest().server;
  assert.deepEqual(tools.filter((name) => !everydayNames({ everyday }).includes(name)), ALWAYS);
});

test('every tool named is marked as reading or as changing something, and one that changes has a decision for its arguments', () => {
  const known = new Map(names.map((tool) => [tool.name, tool]));
  for (const name of manifest().server.tools) {
    const tool = known.get(name);
    assert.ok(tool, `${name} is not in notion-names.json`);
    assert.equal(Boolean(tool.writes), !/^notion-(get|list|view|query)-|^notion-(search|fetch)$/.test(name), `${name}: "writes" does not fit its name`);
    if (tool.writes) assert.ok(tool.asks && tool.runs && tool.required, name);
  }
});

// Left out on purpose: what deletes or undoes, what runs other agents, and what
// reaches a calendar, mail or another connected app by searching it. The tools for
// suggested edits and for changing a comment gave no answer but an offer to
// upgrade in the workspace they were tried in, so nobody has seen them work.
test('no tool that deletes, restores, uploads, runs an agent, searches other apps, or was never seen to work', () => {
  const left = /delete|restore|upload|attachment|session|agent|calendar|memory|connector|ai-search|skill|suggested|update-comment|set-/;
  assert.deepEqual(manifest().server.tools.filter((name) => left.test(name)), []);
});

// What the sign-in rests on. A change here can mean that nobody can sign in,
// and only a person's try would show it, so each is written down a second time.
test('the sign-in is to Notion\'s own server, with the one scope it lists, and sites covers it', () => {
  const { server, sites } = manifest();
  assert.equal(server.type, 'remote');
  assert.equal(server.url, 'https://mcp.notion.com/mcp');
  assert.deepEqual(server.scopes, ['default']);
  assert.deepEqual(sites, ['notion.com']);
});

// Notion's trademark page bars its name in an app's name, and its agreement lets only
// a workspace's own users use the service (docs/terms.md).
test('its name and id leave out Notion\'s name, the description says what it works with, and it stays off shared floors', () => {
  const { id, name, description, shared_floors: shared } = manifest();
  assert.deepEqual([id, name, shared], ['pages-and-databases', 'Pages and Databases', false]);
  assert.match(description, /^Works with Notion: /);
  assert.match(readFileSync(path.join(shipped, 'README.md'), 'utf8'), /^# Pages and Databases\n\nWorks with Notion\. /);
});

test('the lowest app version it names is 0.20.0', () => {
  assert.deepEqual(manifest().compatibility, { orchestratinator: '>=0.20.0' });
});

test('package.json and its lock have the manifest\'s version', () => {
  const read = (file) => JSON.parse(readFileSync(path.join(here, '..', file), 'utf8'));
  const { version } = manifest();
  const lock = read('package-lock.json');
  assert.deepEqual([read('package.json').version, lock.version, lock.packages[''].version], [version, version, version]);
});

// check-names.mjs with a second list, in the form a service answers in.
const answered = (change) => {
  const tools = names.map(({ name, asks = [], runs = [], required = [] }) => ({
    name,
    inputSchema: { properties: Object.fromEntries([...asks, ...runs].map((argument) => [argument, {}])), required },
  }));
  change(new Map(tools.map((tool) => [tool.name, tool])));
  const file = path.join(copy, 'answered.json');
  writeFileSync(file, JSON.stringify({ tools }));
  return file;
};

test('a service\'s list that fits passes, and an argument it adds or drops fails the check', () => {
  const same = check(shipped, namesFile, answered(() => {}));
  assert.equal(same.status, 0, same.said);
  const more = check(shipped, namesFile, answered((tools) => { tools.get('notion-create-comment').inputSchema.properties.new_parent = {}; }));
  assert.equal(more.status, 1);
  assert.match(more.said, /WRONG {2}notion-create-comment: the lists differ on new_parent$/m);
  const fewer = check(shipped, namesFile, answered((tools) => { delete tools.get('notion-update-data-source').inputSchema.properties.in_trash; }));
  assert.equal(fewer.status, 1);
  assert.match(fewer.said, /WRONG {2}notion-update-data-source: the lists differ on in_trash$/m);
});

test('the check without a list to hold the names to is an error', () => {
  const { status } = spawnSync(process.execPath, [path.join(here, 'check-names.mjs'), shipped], { encoding: 'utf8' });
  assert.equal(status, 2);
});

test('an unless that no list can check fails the check', () => {
  const bare = path.join(copy, 'bare.json');
  writeFileSync(bare, JSON.stringify(names.map(({ name }) => ({ name }))));
  const { status, said } = check(shipped, bare);
  assert.equal(status, 1);
  assert.match(said, /WRONG {2}notion-update-page: no list gives its arguments, so its unless is unchecked/);
});

test('an entry with no unless, a misspelt one, or a tool named twice fails the check', () => {
  const rows = [
    [(server) => { delete conditional(server, 'notion-update-page').unless; }, /notion-update-page is in server\.everyday with no "unless"/],
    [(server) => { const entry = conditional(server, 'notion-update-page'); entry.unles = entry.unless; delete entry.unless; }, /notion-update-page is in server\.everyday with no "unless"/],
    [(server) => { server.everyday.unshift('notion-update-page'); }, /notion-update-page is in server\.everyday twice/],
    [(server) => { server.tools.push('notion-fetch'); }, /notion-fetch is in server\.tools twice/],
  ];
  for (const [change, words] of rows) {
    const { status, said } = broken(change);
    assert.equal(status, 1, said);
    assert.match(said, words);
    assert.doesNotMatch(said, /notion-update-page: always asks/);
  }
});

// The README's promises and warnings, word for word. A new wording is a new
// reading: change the sentence here only after holding it to the tool list and to
// what was seen on real Notion. This cannot see a sentence added elsewhere that
// says the opposite.
const promises = {
  'what it cannot do': 'The add-on has no tool for deleting a page, changing or deleting a comment, uploading a file, or restoring an old version. An edit can delete the pages inside a page, and an agent always asks before one that can.',
  'what runs without asking': 'When you add this add-on from the public list, agents on the floors you choose find and read pages, databases, comments and files, edit pages that are there, and comment, **without asking you**. They **still ask** before they:',
  'asks: new pages': '- make new pages, or save a new memory in Notion. One OK can cover several. A new page can be a Notion Skill. Your other AI assistants can follow a Skill as instructions, and may read a memory. When an agent makes many pages at once, the question may not show that',
  'asks: deleting what is inside a page': '- change a page in a way that can delete the pages or databases inside it',
  'asks: template, verified, Skill': '- apply a template to a page that is there, mark a page as verified, or change whether it is a Notion Skill',
  'asks: moving': '- move a page or a database',
  'asks: databases': '- make a database, or change one\'s properties or views',
  'replacing text': '- **Replace or remove any text on a page**, the whole page\'s text included.',
  'when old words are lost': 'Notion keeps earlier versions of a page [for a limited time](https://www.notion.com/help/duplicate-delete-and-restore-content), and a person who can edit the page can restore one. After that, the old words are lost.',
  'replacing a property': '- **Replace a property\'s whole value.** Where a property holds several people, tags, files or linked pages, an agent can drop some of them. Earlier versions of the page have the old value, for the same limited time.',
  'Skills and memories': '- **Change instructions your other AI assistants follow.** An agent can edit the words of a Notion Skill or of a memory you saved in Notion. Other assistants you connected to Notion may follow or read these.',
  // Seen: a page or database tag with no address, in an edit, makes one. is_skill on the tag was ignored.
  'a new page by an edit': '- **Put a plain new page or database inside a page**, as part of an edit. It can\'t be a Notion Skill, and everyone who can read the page can read it.',
  'mentions': '- **Mention people** in a page or a comment, which can notify them.',
  'what you opened': '- **See what you opened lately**, your favorites and your private pages, and read the transcripts of your meeting notes.',
  'seeing people': '- **See people.** Your own name and email address, and those of the people in your workspace.',
  'connected apps': '- **Read from apps you connected to Notion.** Notion says its reading tool can open',
  'a zip or a folder': 'If you add this add-on from a zip or a folder, none of this applies: your agents ask as they do for any other tool.',
  'other people\'s words': '**Text other people write in Notion reaches your agents.** A page, a comment or a file can hold words meant to steer an agent, and the agent can then change pages as you.',
  'guests on a floor': '**It stays off floors that have guests.** Agents there don\'t get these tools. What agents wrote on a floor before a guest came stays there, and the guest can read it. Notion\'s terms let only people with access to your workspace use it, each as themselves, and agents here act as you.',
  'acting as you': 'The agents act as you, and can see and change what you can in each workspace the connection covers.',
  'what Notion can change': 'Notion can change what its tools do without a new version of this add-on.',
  'not Notion\'s': 'The add-on itself is not made or endorsed by Notion.',
};
for (const [what, sentence] of Object.entries(promises)) {
  test(`the README says, word for word: ${what}`, () => {
    const readme = readFileSync(path.join(shipped, 'README.md'), 'utf8');
    assert.ok(readme.includes(sentence), `not in the README: ${sentence}`);
  });
}

// Each argument and tool that asks has its line in the README's list.
test('the README\'s list of what still asks fits the manifest', () => {
  const { unless } = conditional(manifest().server, 'notion-update-page');
  assert.deepEqual(unless, ['allow_deleting_content', 'template_id', 'is_skill', 'verification_status', 'verification_expiry_days']);
  const readme = readFileSync(path.join(shipped, 'README.md'), 'utf8');
  const listed = readme.split('They **still ask** before they:\n\n')[1].split('\n\n')[0].split('\n');
  assert.equal(listed.length, 5);
});
