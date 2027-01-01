// Breaks a copy of this repository in one way at a time, and expects npm test's
// rows to go red each time. A breakage that stays green is a check that does
// not check.
//
//   npm run test:breakages
//
// It works in a temporary folder, several copies at once, and changes nothing here.
// It ends with 1 when a breakage stays green or its text is no longer there.
// Add a line for each new check.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = 'test/manifest.test.mjs';
const LIVE = 'test/check-live.test.mjs';
const SCRIPTS = 'test/scripts.test.mjs';
const TOGETHER = Math.max(2, availableParallelism() - 2);

// For each file: the tests that hold it, then [text there now, text instead].
const breakages = {
  'addon/addon.json': [MANIFEST, [
    ['"id": "pages-and-databases"', '"id": "notion"'],
    ['"name": "Pages and Databases"', '"name": "Notion"'],
    ['Works with Notion: ', ''],
    ['"shared_floors": false', '"shared_floors": true'],
    ['https://mcp.notion.com/mcp', 'https://mcp.notion.com/sse'],
    ['"type": "remote"', '"type": "node"'],
    ['"notion.com"', '"notion.so"'],
    ['"default"', '"ema_issuer:manage"'],
    ['>=0.20.0', '>=0.1.0'],
    ['"version": "', '"version": "9'],
    ['"allow_deleting_content", ', ''],
    ['"template_id", ', ''],
    ['"is_skill", ', ''],
    ['"unless"', '"unles"'],
    [',\n      "notion-update-view"\n', ',\n      "notion-delete-pages"\n'],
    ['"everyday": [\n      "notion-get-self",', '"everyday": ['],
    ['"everyday": [', '"everyday": [\n      "notion-update-page",'],
    ['"everyday": [', '"everyday": [\n      "notion-move-pages",'],
    ['"everyday": [', '"everyday": [\n      "notion-create-database",'],
    ['"everyday": [', '"everyday": [\n      "notion-create-pages",'],
  ]],
  'addon/README.md': [MANIFEST, [
    ['They **still ask** before', 'They **do not ask** before'],
    ['has no tool for deleting a page', 'has a tool for deleting a page'],
    ['always asks before one that can', 'does not ask before one that can'],
    ['- move a page or a database\n', ''],
    ['the old words are lost', 'the old words are kept'],
    ['- **Replace a property\'s whole value.**', '- **Read a property.**'],
    ['- make new pages, or save a new memory in Notion. One OK can cover several.', '- make a database.'],
    ['- **Change instructions your other AI assistants follow.**', '- **Change pages.**'],
    ['- **Put a plain new page or database inside a page**', '- **Edit a page**'],
    ['- **Mention people**', '- **Name people**'],
    ['- **See what you opened lately**', '- **See pages**'],
    ['- **See people.**', '- **See pages.**'],
    ['- **Read from apps you connected to Notion.**', '- **Read from Notion.**'],
    ['none of this applies', 'this applies too'],
    ['**Text other people write in Notion reaches your agents.**', ''],
    ['**It stays off floors that have guests.**', ''],
    ['the question may not show that', 'and always shows that'],
    ['is not made or endorsed by Notion', 'is made by Notion'],
    ['Notion keeps earlier versions of a page [for a limited time](https://www.notion.com/help/duplicate-delete-and-restore-content), and a person who can edit the page can restore one. ', ''],
    [' Earlier versions of the page have the old value, for the same limited time.', ''],
    [' Other assistants you connected to Notion may follow or read these.', ''],
  ]],
  'package-lock.json': [MANIFEST, [['"version": "', '"version": "9']]],
  'scripts/check-live.mjs': [LIVE, [
    ['if (answer.status !== 200) stop', 'if (false) stop'],
    ['(?<![\\\\w-])', ''],
    ['(?![\\\\w-])', ''],
    ['if (gone.length === names.length) stop', 'if (false) stop'],
    ['if (gone.length) say', 'if (false) say'],
    ['gone.length ? 1 : 0', '0'],
  ]],
  'test/check-names.mjs': [MANIFEST, [
    ['for (const name of twice(server.tools)) fault', 'for (const name of []) fault'],
    ['for (const name of twice(entries.map(({ tool }) => tool))) fault', 'for (const name of []) fault'],
    ['if (!Array.isArray(unless)) fault', 'if (false) fault'],
    ['if (!server.tools.includes(name)) fault', 'if (false) fault'],
    ['if (differ.length) fault', 'if (false) fault'],
    ['if (unless.length && !told.length) fault', 'if (false) fault'],
    ['if (!unless.includes(argument)) fault', 'if (false) fault'],
    ['!takes.includes(argument))) fault', 'false)) fault'],
    ['required.includes(argument))) fault', 'false)) fault'],
    ['process.exit(2)', 'process.exit(0)'],
    ['wrong ? 1 : 0', '0'],
  ]],
  'scripts/make-submission.sh': [SCRIPTS, [
    ['\'\' | 0* | *[!0-9]*)', '\'\')'],
    ['0* | ', ''],
    ['[ -e "$list/.git" ] && ', ''],
  ]],
  'scripts/can-sign-in.mjs': [SCRIPTS, [
    ['first.status < 400 || ', ''],
    ['first.status < 400 ||', 'first.status !== 401 ||'],
    ['|| first.status >= 500 ', ''],
    ['[408, 429]', '[429]'],
    ['[408, 429]', '[408]'],
    ['|([^\\s,"]+)', ''],
    ['if (!about.every(safe)) stop', 'if (false) stop'],
    [', `${server.origin}/.well-known/oauth-protected-resource`]', ']'],
    ['`${server.origin}/.well-known/oauth-protected-resource${path}`, ', ''],
    ['described.hash || ', ''],
    ['described.username || ', ''],
    ['if (described.search) return described.href === asked.href;', ''],
    ['described.origin === asked.origin && ', ''],
    ['address.pathname.replace(/\\/+$/, \'\')', 'address.pathname'],
    ['`${trimmed(asked)}/`.startsWith(`${trimmed(described)}/`)', 'trimmed(asked).startsWith(trimmed(described))'],
    ['if (!issuer) stop', 'if (false) stop'],
    ['if (!safe(issuer.href)) stop', 'if (false) stop'],
    ['issuer.search || ', ''],
    [' || issuer.hash', ''],
    ['[resource.found.scopes_supported || []].flat()', '(resource.found.scopes_supported || [])'],
    ['  `${issuer.origin}/.well-known/oauth-authorization-server${tail}`,\n', ''],
    ['  `${issuer.origin}${tail}/.well-known/oauth-authorization-server`,\n', ''],
    ['  `${issuer.origin}/.well-known/openid-configuration${tail}`,\n', ''],
    ['  `${issuer.origin}${tail}/.well-known/openid-configuration`,\n', ''],
    ['String(text).replace(/\\/$/, \'\')', 'String(text)'],
    ['unslashed(auth.issuer) === unslashed(namedIssuer)', 'true'],
    [', safe(auth.registration_endpoint)]', ', true]'],
    ['methods === undefined || list(methods)', 'list(methods)'],
    ['list(methods).includes(\'none\')', 'true'],
    ['list(auth.code_challenge_methods_supported).includes(\'S256\')', 'true'],
    ['safe(auth.authorization_endpoint) && !fragment', 'true'],
    [' && !fragment', ''],
    [', safe(auth.token_endpoint)]', ', true]'],
    ['!Array.isArray(responses) || responses.includes(\'code\')', 'true'],
    [', safe(auth.revocation_endpoint)]', ', true]'],
    [', auth.revocation_endpoint]', ']'],
    ['missing ? 1 : 0', '0'],
  ]],
};

const work = mkdtempSync(path.join(tmpdir(), 'notion-breakages-'));
const queue = Object.entries(breakages).flatMap(([file, [tests, changes]]) => changes.map(([now, instead]) => ({ file, tests, now, instead })));
const total = queue.length;
const say = (line) => process.stdout.write(`${line}\n`);
let wrong = 0;

async function one({ file, tests, now, instead }, number) {
  const copy = path.join(work, String(number));
  mkdirSync(copy);
  for (const part of ['addon', 'scripts', 'test', 'package.json', 'package-lock.json']) {
    cpSync(path.join(root, part), path.join(copy, part), { recursive: true });
  }
  const text = readFileSync(path.join(copy, file), 'utf8');
  if (!text.includes(now)) {
    wrong += 1;
    say(`NOT THERE  ${file}: ${now.trim()}`);
    return;
  }
  writeFileSync(path.join(copy, file), text.replace(now, () => instead));
  const status = await new Promise((resolve, reject) => {
    spawn(process.execPath, ['--test', tests], { cwd: copy, stdio: 'ignore' }).on('error', reject).on('close', resolve);
  });
  if (status === 0) {
    wrong += 1;
    say(`GREEN      ${file}: ${now.trim()}`);
  }
}

try {
  await Promise.all(Array.from({ length: TOGETHER }, async () => {
    while (queue.length) await one(queue.shift(), queue.length);
  }));
} finally {
  rmSync(work, { recursive: true, force: true });
}
say(`${total} breakages, ${total - wrong} red.`);
process.exitCode = wrong ? 1 : 0;
