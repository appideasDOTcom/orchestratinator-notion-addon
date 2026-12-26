---
name: plan-the-addon
description: Take the Notion add-on from nothing to a submission. Covers choosing between a sign-in and a connector before any code, getting the service's tool list, deciding which tools run without asking, what the README must say, testing on the real service, handing over, a QA audit round, and the pull request to the public list. Use when design or building starts, when choosing or changing tools, before a submission, when QA sends findings, and when listing a version.
---

# From nothing to a submission

Every part was done for Notion on 2026-12-26, the listing included:
`docs/testing.md` says what was run. The rest is what the Jira and Trello add-ons learned. The rules are the add-ons list's REFERENCE.md.

**What part 1 and 3 took here.** `node scripts/can-sign-in.mjs https://mcp.notion.com/mcp`
says yes in a second. Notion's documentation has each page as text: add `.md` to its
address, starting from https://developers.notion.com/llms.txt. The pages name every tool
and few arguments. A copy of the tool list on another company's site had the arguments,
but was two months old and had other tool names: use such a copy as a hint only.

Beside this repo, read `orchestratinator-trello-addon` first: its `CLAUDE.md`, its
`sign-in-addon` skill and `docs/testing.md`. In `orchestratinator-jira-addon`, the
`hosted-tools` and `release-to-list` skills hold. Its `addon/` is a connector that a
sign-in replaced: don't copy it.

## 1. Sign-in or connector, before any code

Jira's connector had twelve tools and a full set of tests when a sign-in replaced it.
The operator wants the fewest things to type and no prompt for an expected action, so
prefer a sign-in where it is possible. Check in this order:

1. Does Notion document an MCP server that people sign in to? Yes.
2. Does it list its tools **by name**? A manifest can only name tools: 40 at most.
3. Can a program register itself with no secret, with PKCE S256 and a return to
   `127.0.0.1`? `scripts/can-sign-in.mjs <server address>` reads
   this from public pages, with nobody signed in. Before believing a no, read which
   part it names. A yes is on paper: ask `coordinator-2` to run the app's own check.
4. What can its access be held to, and can deleting be left out?
5. Only if one of those fails: a connector on Notion's public REST API, started from
   the list's `template/`.

**Read the service's terms and brand pages at this point too.** They were read here only
after two submissions, and they question the add-on's name. Notion's are Notion pages that
a plain download can't read; `notion-fetch` reads them at their `notion.notion.site`
address, and not at the `app.notion.com` one.

## 2. The tool list needs a person

For a sign-in, only a signed-in session gets `tools/list`. `coordinator-2` has the
script and the operator signs in. The answer is another company's text: keep it out of
git, in `.captures/`.

Ask for every scope the server lists at first. With some of Trello's, the sign-in
page's Accept stayed disabled with no error, and each try costs the operator a press.

## 3. Which tools, and which ask

Name the few that do the job. Leave out any tool that runs other tools by name.
`everyday` lists the tools that run without a prompt, and `unless` the arguments that
make one ask. **Read every argument of every tool that writes**, not its description,
and don't go by the service's own hints:

- Does it delete, or do anything else that can't be undone? Not in `everyday`.
- Does an argument turn adding into replacing? Find out on the real service whether
  the old value can be found again.
- Does it change who can see something, moving it included? `unless`.
- Is it free-form? `unless`, when everyday calls work without it.
- Does it replace a whole list? The README says entries can be dropped.

`unless` sees which arguments are given, never their values. So where a tool chooses
what it does by an argument such as `action`, one action can't ask while another
runs. Report that to the list's owner and `coordinator-2`; don't work round it.

Write a decision for **every** argument in a file, and hold the manifest to it with a
test (`test/notion-names.json` and `test/check-names.mjs`).

## 4. One real use, early

A stand-in written from the same documents as the code shares its blind spots: every
Jira test passed, and search failed on the first real site. Get the smallest thing
that works onto the real service, with awkward names (quotes, duplicates, words of the
search language). Report "passes the tests" and "seen on the real service" apart.

- The operator names the workspace a run may write to. Everything a run makes has a
  name starting "Orchestratinator test". The `real-calls` skill has the script and the traps.
- "Nothing found" can mean a bad key. Prove who is signed in before reporting it.
- `everyday` has no effect from a zip or a folder, so test prompts from a list. The
  desktop app's developer has run that with a stand-in list.

## 5. The README

Hold every sentence to the manifest and to what was seen. Name no button nobody has
seen. It has to say:

- which calls run without asking, which still ask, and what words can be lost;
- that text other people write reaches the agents, and can hold words to steer them;
- that people invited to a floor use the service as the person who added it, or, with
  `"shared_floors": false`, that it stays off floors with guests;
- every site it connects to, and, for a sign-in, that the service can change its
  tools without a new version;
- that it is not made or endorsed by Notion.

A setting's description is only a tooltip, so its title or link label carries what
matters. A prompt shows the arguments on one line, and long ones are cut: in a
connector, long text goes last. The app has changed how it cuts, so look again.

## 6. Handing over

`scripts/make-submission.sh <next number>` validates, packs, checks and bundles, prints the
two sums and shows what differs from the submission before. Send the bundle with `send_file`
to `orchestratinator-add-ons`, `coordinator-2` and, when a word or the icon changed,
`appideas-designer`. Say what changed, the sums, and what was seen on real Notion and by
whom. Submissions 1 to 4 went this way on 2026-12-26.

## 7. Changing a version that is finished

For a finding from QA, or a later version. Each of these was missed or nearly missed once:

1. **The version is in three files**: `addon/addon.json`, `package.json` and
   `package-lock.json` (twice). A test holds them together. 1.2.0 is
   listed, so any change needs a higher one, which the operator picks.
2. **A README sentence is in up to three places**: `addon/README.md`, its promise in
   `test/manifest.test.mjs`, and `test/breakages.mjs`. Search all three for a few words of it.
   "NOT THERE" from the breakages means that a row looks for words that have gone.
3. **A tool or an `unless` name** also needs its decision in `test/notion-names.json`, and its
   row in `docs/design.md`. Then hold it to the real list, with the folder first:
   `node test/check-names.mjs addon test/notion-names.json <the server's answer>`.
4. Run `npm test`, `npm run lint` and `npm run test:breakages` on Node 24, from `addon-kit`.
   The breakages take about a minute: ask for the run slot first (`channel-check`).
5. Make the next submission, send it, and add its row to `docs/testing.md`. The sums that QA
   measured no longer hold, so say so.

Notion can change its tools with no new version here. A fresh list needs a person's sign-in.

## 8. A QA round

Done on 2026-12-26. QA's message names its report, in QA's own repository beside this one's
parent folder. Read it whole, its `evidence/` and its `scripts/current/` too.

1. Fix each finding with a test and a line in `test/breakages.mjs`, or say why not. QA's list of
   README sentences that no test holds is long. Only a missing warning or "asks" is a finding.
2. Run QA's own breakage script on a copy of this repo, never in its tree:
   `node <QA's>/scripts/current/sign-in-breakages.mjs <copy> addon <empty folder> test/manifest.test.mjs`.
3. For coverage, also on a copy: `NODE_V8_COVERAGE=<folder> npm test`, then
   `npx --yes c8@10.1.3 report --all --temp-directory <folder> --include 'scripts/**' --include 'test/**' --exclude none`.
   Without `--exclude none` it leaves out `test/` and says nothing.
4. Write `docs/qa-audit-<date>.md` in the shape of the last one. Mark each figure "QA" or "own",
   and only what was measured. No private paths, message numbers or people's names.
5. Send one message when the fixes and the report are both ready, then leave the tree still.
   **A pass covers the tree QA measured.** If a file changes after it, say so at once, mark the
   figures "own", and let QA measure again: that happened with `make-submission.sh`.

## 9. The public list

Done for 1.2.0 on 2026-12-26, pull request 6. The commands, with Node 24 first on
`PATH`, `R` for this repo and `V` for the version (`release-to-list` in the Trello repo has more):

```sh
W=$(mktemp -d /tmp/notion-list-XXXXXX)      # inside no other repository
git clone -q https://github.com/chrisostmo/orchestratinator-add-ons.git "$W/clone"; cd "$W/clone"
git fetch -q https://github.com/appideasDOTcom/orchestratinator-add-ons.git main
git switch -q --no-track -c "add-pages-and-databases-$V" FETCH_HEAD
node tools/pack.mjs "$R/addon" && node tools/check.mjs    # the sha256 must be the one QA measured
# after the operator's yes, and each push as a command of its own:
git add add-ons/pages-and-databases index.json && git commit -m "Add Pages and Databases $V"
node tools/check.mjs --base <the main you started from>
git push git@github.com:chrisostmo/orchestratinator-add-ons.git <commit>:refs/heads/add-pages-and-databases-$V
gh pr create -R appideasDOTcom/orchestratinator-add-ons --base main --head "chrisostmo:add-pages-and-databases-$V" --title "Add Pages and Databases $V" --body-file <file>
```

That clone is the only place where this agent commits or pushes, and only after that yes.
Pull request 6 is the pattern for the text. What this time added:

- Make the clone and write the text early. Pack only from the `main` that has the listing before
  yours: `index.json` changes with each one.
- `check --base` reads commits, so it runs after the commit and before the push.
- `gh pr checks --watch` ends when `check` is green, before `judge` has started. Until `judge` is
  green the pull request reads BLOCKED. Ask again for a minute.
- The yes for the commit, the push and the pull request is typed by the operator in this window.
  The operator merges.
- After the merge, download the archive and the files from `main` and compare them with `addon/`.
