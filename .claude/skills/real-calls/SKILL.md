---
name: real-calls
description: Make calls to the real Notion server for a test run, keep each answer, and read Notion's own quirks before trusting a result. Use before any real call to Notion, when a tool's behavior has to be seen, and when cleaning up what a run made.
---

# Real calls to Notion

About 80 were made on 2026-12-26. The steps, and what was seen, are in `docs/testing.md`.

## Before the first call

- A person signs in. This agent never opens a sign-in page and never reads the file that
  holds the sign-in. In the first round `coordinator-2` held it and gave a script that made
  calls. That sign-in has ended, so a new run needs a new one. Ask who holds it. If a call is refused, send that agent the calls to run.
- Call `notion-get-self` first, and stop if it is not the workspace the operator allowed.
- A run changes and deletes only what it made. Its names start "Orchestratinator test".

## The script

`call.sh` keeps the answer in `.captures/run-<date>/<label>.json` and the call in
`calls.log`, both out of git, and prints the start of the answer.

```sh
CALLER=.scratch/caller .claude/skills/real-calls/call.sh 01-self notion-get-self '{}'
```

`CALLER` is an executable of yours in `.scratch/` that takes the tool and the JSON and runs
the holder's script. This version was tried on a stand-in caller only. The run used an
earlier one with the holder's script written into it.

## What misleads

- **A direct call shows what a tool does, and nothing about what asks.** Only the app, with
  the add-on added from a list, shows that.
- `view-version` with a time before the page existed says the page did not exist yet. Half
  a second was enough. Try again a second or two later.
- A search a few seconds after a page is made may not find it. Fetch it by its id.
- A new page's first top-level heading is dropped with no warning. Start with other text.
- **`is_skill` on a new page turns it on at once for the person's other assistants.** Take it
  off in the next call, and read `notion-get-enabled-skills` until it is empty.
- Some tools answer with an offer to upgrade, not an error. Read the words, not `isError`.
- Notion's terms are Notion pages: `notion-fetch` reads them at `notion.notion.site`.
