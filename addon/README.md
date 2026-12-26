# Pages and Databases

Works with Notion. Lets your agents find what they need in your Notion pages and databases, read a page and do the work it describes, write up what they did, and keep a task's entry up to date as they go.

The tools are Notion's own, from the server Notion runs for AI agents. This add-on signs you in to it and gives your agents some of its tools. The add-on itself is not made or endorsed by Notion. Notion is a trademark of Notion Labs, Inc.

## What it does

You can ask an agent to:

- **Find things.** "Find the page on our release steps." "Which tasks in the Website database are not started?"
- **Read a page and do what it says.** Its text, properties, comments and the files on it.
- **Write a page.** "Write up what you changed and put it under Release notes."
- **Update a page.** Its text, properties, icon and cover. "Set the task to Done and add what you found."
- **Comment.** "Say on that page that the fix is in." Or reply to a comment.
- **Set up a database.** Make one, change its properties, or add and change its views.
- **Move a page** or a database to another place.

The add-on has no tool for deleting a page, changing or deleting a comment, uploading a file, or restoring an old version. An edit can delete the pages inside a page, and an agent always asks before one that can. There is no tool for Notion Calendar, Notion Mail or Notion's own agents.

Some of what Notion's tools do isn't there in every workspace. The agent then gets Notion's message saying so.

## What agents do without asking

When you add this add-on from the public list, agents on the floors you choose find and read pages, databases, comments and files, edit pages that are there, and comment, **without asking you**. They **still ask** before they:

- make new pages, or save a new memory in Notion. One OK can cover several. A new page can be a Notion Skill. Your other AI assistants can follow a Skill as instructions, and may read a memory. When an agent makes many pages at once, the question may not show that
- change a page in a way that can delete the pages or databases inside it
- apply a template to a page that is there, mark a page as verified, or change whether it is a Notion Skill
- move a page or a database
- make a database, or change one's properties or views

Without asking, an agent can also:

- **Replace or remove any text on a page**, the whole page's text included. Notion keeps earlier versions of a page [for a limited time](https://www.notion.com/help/duplicate-delete-and-restore-content), and a person who can edit the page can restore one. After that, the old words are lost.
- **Replace a property's whole value.** Where a property holds several people, tags, files or linked pages, an agent can drop some of them. Earlier versions of the page have the old value, for the same limited time.
- **Put a plain new page or database inside a page**, as part of an edit. It can't be a Notion Skill, and everyone who can read the page can read it.
- **Change instructions your other AI assistants follow.** An agent can edit the words of a Notion Skill or of a memory you saved in Notion. Other assistants you connected to Notion may follow or read these.
- **Mention people** in a page or a comment, which can notify them.
- **See people.** Your own name and email address, and those of the people in your workspace.
- **See what you opened lately**, your favorites and your private pages, and read the transcripts of your meeting notes.
- **Read from apps you connected to Notion.** Notion says its reading tool can open [results from apps such as Slack or Google Drive](https://developers.notion.com/guides/mcp/tools-search-reference) that you can open yourself.

If you add this add-on from a zip or a folder, none of this applies: your agents ask as they do for any other tool.

**Text other people write in Notion reaches your agents.** A page, a comment or a file can hold words meant to steer an agent, and the agent can then change pages as you. Choose only the floors that need it.

**It stays off floors that have guests.** Agents there don't get these tools. What agents wrote on a floor before a guest came stays there, and the guest can read it. Notion's terms let only people with access to your workspace use it, each as themselves, and agents here act as you.

## Set it up

Press **Add and sign in**. Your browser opens Notion's page. Sign in there and allow the connection. There is nothing to type in Orchestratinator, and nothing to fill in under Settings.

If its card later shows **Sign in**, you are no longer signed in. Press it to do the same again.

The agents act as you, and can see and change what you can in each workspace the connection covers.

**You have to be a member of the workspace.** Notion doesn't let a workspace's guests connect. If your company manages which apps may connect, an administrator may have to allow this one first. Notion explains [what administrators can allow and block](https://www.notion.com/help/notion-mcp).

## What it connects to

- **`notion.com`**: `mcp.notion.com`, where the sign-in starts and where Notion's server for AI agents is. It receives whatever the agent asked for: a search, a page's address, the text of a new page or comment.

This add-on holds no program of its own. Notion can change what its tools do without a new version of this add-on.

## License

MIT
