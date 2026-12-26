# Notion add-on: design

Written 2026-12-26. "Read" means read that day on Notion's public pages, or in the
server's public metadata, with nobody signed in. "Seen" means a real call that day:
`docs/testing.md` has them.

## What a person asks an agent to do

- **Find things.** "Find the page on our release steps." "Which tasks in Website are
  not started?"
- **Read a page and do what it says.** Text, properties, comments, files.
- **Write a page.** "Write up what you changed under Release notes."
- **Update a page.** "Set the task to Done and add what you found."
- **Comment**, or reply.

## How a person signs in

By signing in, with nothing to type (`server.type` `"remote"`), at
`https://mcp.notion.com/mcp`. Read: a program can register itself, with no secret,
with PKCE S256; every address is on `mcp.notion.com`; the one scope is `default`. The
app's own check says yes (`coordinator-2`, 20165). So there is no connector and no key.

The scope can't be narrowed, and Notion's pages say its tools act with everything the
person can open. What an agent may do is therefore held by the tools named, and by
which of them ask.

**No window.** Agents need the tools; a person has Notion itself open for the rest.

## Tools

Held to the list Notion's server answered with on 2026-12-26, 66 tools. 21 are named.

| For | Tools | Asks? |
|---|---|---|
| Who and where | `get-self`, `get-users`, `get-teams` | No |
| Finding | `search`, `list-pages`, `list-page-backlinks`, `query-data-sources` | No |
| Reading | `fetch`, `get-comments`, `get-file-content` | No |
| What a page said before | `view-version`, `get-version-changes` | No |
| Whether a slow write is done | `get-async-task` | No |
| Editing pages | `update-page` | Only with the arguments below |
| Commenting, replying | `create-comment` | No |
| Making pages | `create-pages` | Always: see below |
| Moving | `move-pages` | Always: it changes who can see the page |
| Databases | `create-database`, `update-data-source`, `create-view`, `update-view` | Always |

Each name starts with `notion-`. `update-page` asks when given:

| Argument | Because |
|---|---|
| `allow_deleting_content` | The edit may then delete pages and databases inside the page |
| `template_id` | It adds a whole template to a page that is there |
| `is_skill` | It makes a page instructions for other AI assistants, or stops that |
| `verification_status`, `verification_expiry_days` | It marks a page as checked, in the person's name |

**Why a new page asks.** `create-pages` takes `is_skill` inside each entry of `pages`, where
`unless` can't see it. Seen on real Notion: a page made with it was on the person's list
of enabled Skills at once, so words planted on a page could leave lasting instructions
for all of the person's assistants. `parent: "memory"` saves a memory the same way.
`coordinator-2` ruled that the tool asks every time (20260) and puts the choice to the
operator. An edit can still make a plain page or database inside a page, and it can't make
it a Skill: Notion ignored the flag there.

**Rewording a page runs unasked**, as the operator ruled for this round. Notion keeps
earlier versions for a limited time, and the README says that after it the words are lost.

## Left out, and why

- **`delete-pages`, `delete-databases`, `delete-comment`.** An agent doesn't need them
  for the work above, and a person can do it in Notion.
- **`restore-version`.** It undoes other people's edits and removes comments.
  `restore-pages` goes with deleting.
- **Suggested edits, `update-comment`, `set-discussion-resolved`, reactions.** In the
  workspace they were tried in they answer only with an offer to upgrade, so nobody has
  seen them work. Suggested edits would suit agents well: add them when somebody can.
- **Custom Agent, Skill and memory tools.** They run or steer other agents.
- **Calendar, meeting-note and `connector-search` tools.** Another job, and
  `connector-search` searches mail and chat.
- **Uploads, attachments and folders.** An upload needs a second request that the
  add-on can't make.
- **`get-context`.** It hands an agent instructions kept in Notion to follow.
- **`duplicate-page`, favorites and sidebar tools.** Not needed.

## What the format can't say

`unless` sees the names of a call's own arguments, not values and nothing inside them. That
costs a prompt for every new page here, when only a Skill or a memory should ask.

## Open

1. New pages ask. The operator was told and has said nothing against it (20417).
2. What Notion's sign-in page shows, and whether it offers more than one workspace. Every
   tool takes `workspace`, "required when the connection covers multiple workspaces".
3. Notion's pages say `fetch` opens results from connected apps. The workspace tried has no
   such search, so the README gives it as Notion's statement.
4. License MIT and author "APP(ideas)" follow Jira and Trello, by the lead's call (20417). The
   operator picked 1.2.0 for the list (20376).
