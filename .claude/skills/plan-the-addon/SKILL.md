---
name: plan-the-addon
description: Take the Notion add-on from nothing to a submission. Covers choosing between a sign-in and a connector before any code, getting the service's tool list, deciding which tools run without asking, what the README must say, testing on the real service, and handing over. Use when design or building starts, when choosing or changing tools, and before a submission.
---

# From nothing to a submission

**None of this has been done for Notion.** It is what the Jira and Trello add-ons
learned, read from their repositories on 2026-12-25. Replace each part with what
really happened here as it happens. The rules are the add-ons list's REFERENCE.md.

Beside this repo, read `orchestratinator-trello-addon` first: its `CLAUDE.md`, its
`sign-in-addon` skill and `docs/testing.md`. In `orchestratinator-jira-addon`, the
`hosted-tools` and `release-to-list` skills hold. Its `addon/` is a connector that a
sign-in replaced: don't copy it.

## 1. Sign-in or connector, before any code

Jira's connector had twelve tools and a full set of tests when a sign-in replaced it.
The operator wants the fewest things to type and no prompt for an expected action, so
prefer a sign-in where it is possible. Check in this order:

1. Does Notion document an MCP server that people sign in to? (From memory, not
   checked: it has a hosted one. Start from Notion's own developer pages.)
2. Does it list its tools **by name**? A manifest can only name tools: 40 at most.
3. Can a program register itself with no secret, with PKCE S256 and a return to
   `127.0.0.1`? The Trello repo's `scripts/can-sign-in.mjs <server address>` reads
   this from public pages, with nobody signed in. Before believing a no, read which
   part it names. A yes is on paper: ask `coordinator-2` to run the app's own check.
4. What can its access be held to, and can deleting be left out?
5. Only if one of those fails: a connector on Notion's public REST API, started from
   the list's `template/`.

## 2. The tool list needs a person

For a sign-in, only a signed-in session gets `tools/list`. `coordinator-2` has the
script and the operator signs in. The answer is another company's text: keep it out of
git. Before the first capture, add a `.gitignore` with `.captures/`, `.scratch/` and
`node_modules/`.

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
test (`test/trello-names.json` and `test/check-names.mjs` in the Trello repo).

## 4. One real use, early

A stand-in written from the same documents as the code shares its blind spots: every
Jira test passed, and search failed on the first real site. Get the smallest thing
that works onto the real service, with awkward names (quotes, duplicates, words of the
search language). Report "passes the tests" and "seen on the real service" apart.

- The operator names the workspace a run may write to. Everything a run makes has a
  name starting `orch-test`.
- "Nothing found" can mean a bad key. Prove who is signed in before reporting it.
- `everyday` has no effect from a zip or a folder, so test prompts from a list. The
  desktop app's developer has run that with a stand-in list.

## 5. The README

Hold every sentence to the manifest and to what was seen. Name no button nobody has
seen. It has to say:

- which calls run without asking, which still ask, and what words can be lost;
- that text other people write reaches the agents, and can hold words to steer them;
- that people invited to a floor use the service as the person who added it;
- every site it connects to, and, for a sign-in, that the service can change its
  tools without a new version;
- that it is not made or endorsed by Notion.

A setting's description is only a tooltip, so its title or link label carries what
matters. A prompt shows the arguments on one line, cut at 300 characters: in a
connector, long text goes last.

## 6. Handing over

Raise the version for every submission. Run the tests, then the `addon-kit` tools.
Send the pack with `send_file` to `orchestratinator-add-ons` and `coordinator-2`, with
its size, its sha256, what changed, and what was seen on real Notion and by whom.
`appideas-designer` makes the icon, and `appideas-qa` audits before listing. The
public list takes a pull request, which is the operator's to allow: see
`release-to-list` in the Jira repo.
