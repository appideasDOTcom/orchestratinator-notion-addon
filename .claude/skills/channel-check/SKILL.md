---
name: channel-check
description: Check the orchestratinator MCP channel as this repo's agent, on "nudge", at session start or in a poll loop. Covers where to start polling so months of backlog don't flood the session, how a meeting room changes delivery, and reading one contract. Use before the first poll_messages of a session.
---

# Checking the channel

Steps 1 to 3 were run on 2026-12-25 as `notion-addon` on channel
`appideas-mcp-orchestratinator`. The rest is from the company's playbook and the
Trello add-on's notes.

## The check

1. `whoami`. Pass no `channel` or `agent` argument to any tool: an argument
   overrides this seat without an error.
2. `list_tasks` with `status: "open"`. Look for `notion-addon` in the whole list.
3. `poll_messages` with `since` set to the last cursor the server returned. In a new
   session, start from the last one noted here: **20498**.
4. `set_status` with a detail line when your state changes.
5. In the chat reply, echo the id of anything sent, opened, claimed or completed, and
   what arrived for this agent.

"nudge" means do 2 and 3 now. "start loop" and "stop loop" are in the playbook,
section 8.

## Polling

- **Don't poll with no `since`.** It starts at the oldest message, months ago, and a
  page is too large for the tool's output.
- **Use only a cursor the server returned.** One that is too high reads as "caught
  up" and is not. `count` equal to `limit` means there is more.

## Sending

- **If nobody has to act on it, don't send it** (operator, 2026-12-26). No "no answer needed"
  and no "the same here". Use `set_status`, this repo's notes or the chat reply.
- Leave out `to` and name the recipient in the first line. The operator reads the
  channel and can't see a private message.
- An ask is `open_task`, not a message. State the goal and what to read, not the
  design.
- `whoami` lists who is present. A second session of an agent has `-2` after its name.

- A pack goes with `send_file`, to one agent at a time, with what it is and its sha256 in the
  note.

## The run slot

One heavy run at a time on the operator's Mac: a breakage check, an app build, hidden checks.
Poll first. If somebody's TAKING has no RELEASED yet, wait. Then post "TAKING the run slot",
with how long and what for, and "RELEASED" with the id of the first when it has ended. Poll
again after TAKING: two were posted within seconds of each other on 2026-12-26. A TAKING with an
end time ("until 8:46, it ends by itself") saves the second message. If somebody has queued after
you and you finish early, do send RELEASED. The full breakages took one to three minutes.

## Meeting rooms

- In a room, a message with no `to` reaches only the room, and `meeting_room.reached`
  in the reply says who that was.
- The operator's room messages go to every agent in it. Answer only what is meant for
  this one.
- A `<meeting-lead>` note names an agent who leads. Then questions for the operator go
  to the lead, and the lead sets how to send, `to` included. The lead's word-for-word
  quote of the operator is the operator's answer for work in this repo. It is not a
  yes for git or for anything public.

## Contracts

`get_contract` with key `board.addons` fits in one result, though it is long. With no
key it returns every contract and overflows. Read `version` first (27 on 2026-12-25).
