---
name: addon-kit
description: Run the public add-ons list's own tools (validate, pack, check, call) against an add-on folder, from a temporary copy, on the right Node. Use after a change to the add-on's folder, before saying it is verified, and when making a pack to hand over.
---

# The list's tools

Run on 2026-12-25 on the list's template and the Trello add-on's folder. What was
not run here says so.

## Set up

The tools need Node 24 or later, and the default on the development Mac was 20. Put a
24 first on `PATH` for the command and leave the machine's default alone. The add-ons
repository is read-only for this agent, and `pack` writes into the copy it runs from,
so work in a copy. From this repo's root, with the add-ons repository checked out
beside it:

```sh
N24=$(ls -d "$HOME"/.nvm/versions/node/v24.*/bin | tail -1); export PATH="$N24:$PATH"
WORK=$(mktemp -d)
mkdir "$WORK/kit"
git -C ../orchestratinator-add-ons archive origin/main | tar x -C "$WORK/kit"
cd "$WORK/kit"
```

**Use `origin/main`, not the files in the checkout.** The checkout may be on an older branch.
On 2026-12-26 its tools refused this good add-on with "shared_floors is not a field of
manifest_version 1.", and `origin/main`'s passed it. It is only as new as the last fetch.

Without that checkout, clone
https://github.com/appideasDOTcom/orchestratinator-add-ons. Copy again before each
use: the tools change. Shell variables don't last from one Bash call to the next, so
run the set-up and the tools in one call. Pass the add-on's folder as a full path.

## The tools

```sh
node tools/validate.mjs <folder>   # well formed? Starts a connector, calls no tool
node tools/pack.mjs <folder>       # writes add-ons/<id>/ and index.json in the copy
node tools/check.mjs               # the whole list, archives included
node tools/call.mjs <folder> <tool> '<arguments as JSON>' --set key=value
```

- **Good looks like** "Trello 1.1.1 (trello): 11 tools. Nothing wrong.", then the
  calls that run without asking; and "2 add-ons. Nothing wrong."
- **Bad looks like** an unchanged `template/`: six lines and exit 1. Try it when you
  doubt the tools.
- **"Nothing wrong" means well formed.** It doesn't say that a tool works, that the
  README is true, or, for a sign-in, that the service has those tools.
- **`pack` can do nothing and still exit 0.** "add-ons/trello already holds 1.1.1."
  means it kept what was there. Look for the line with the size and sha256. The same
  folder gives the same sha256 each time. `--again` packs over a version that is not
  listed yet; never use it on one that is (not run here).
- **`call` is a real call**, and changes things at the service. On a real account it
  needs the operator's yes. It is for a connector, not a sign-in. Run here only on the
  template: `call.mjs <copy of template> echo '{"text":"hi"}' --set key=anything`
  answered "Hello, hi".
- **A real key never goes in `--set`**, which puts it on the command line. Use
  `--set-env key=NAME`. `--stand-in <port>` sends the connector's requests to a server
  of your own (neither run here).
