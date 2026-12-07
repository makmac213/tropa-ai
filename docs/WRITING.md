# Writing guide

Write all TropaAI text in Simplified Technical English (STE). This includes the README, the docs, the changelog, the text in the app, error messages, and the messages that TropaAI posts in the chat.

STE makes text easy to read for people who do not speak English as a first language, and easy to translate.

## Rules

1. **Short sentences.** A maximum of 20 words in an instruction. A maximum of 25 words in a description.
2. **One instruction in each sentence.** Put steps in a numbered list, in the sequence that the user does them.
3. **Use the imperative for instructions.** Write "Click **Apply**", not "You can click Apply" or "Apply should be clicked".
4. **Use the active voice.** Write "TropaAI saves the file", not "The file is saved".
5. **Use one word for one thing.** Do not use synonyms. Use the terms in the table below.
6. **Use simple words.** Write "use", not "utilize". Write "start", not "initiate". Write "examine", not "look into".
7. **No idioms or slang.** Do not write "under the hood", "out of the box", "kick off" or "for good".
8. **No contractions.** Write "do not", "cannot", "it is".
9. **Put the condition first.** Write "If the team is not running, click **Start the team**."
10. **Give the result after the action** when it helps: "Click **Restart all**. Each agent restarts and continues its conversation."
11. **Warnings start with the risk.** Write "**Warning:** agents can then run commands without your approval."
12. **No emojis** in text. Use the button's text label to refer to a button.

UI labels, commands, file names and code stay as they are. Put them in bold (labels) or in `code` (commands and files).

## Terms

| Use | Do not use |
|---|---|
| agent | bot, worker, AI |
| lead | leader, orchestrator, manager |
| room | channel, chat (for the place) |
| team | crew, squad, group |
| watcher | daemon, poller |
| host helper | host daemon, helper process |
| wake | ping, poke, trigger |
| restart | relaunch, reboot |
| start / stop | launch / kill, spin up / tear down |
| select | pick, choose |
| click | hit, press (for buttons) |
| press | (for keys only) |
| refer to | see (for links) |
| approval | permission request (for the prompt you answer) |

## Examples

| Before | After |
|---|---|
| Hover it in the projects list and click the box icon, and it moves to **Archived**, where everything is kept. | Move the pointer over the project and click the box icon. TropaAI keeps the chat, tasks, files and team. |
| It gives up politely after 3 tries. | It stops after 3 tries and tells you. |
| Wakes for it are held until it can work again, instead of being typed into a CLI that drops them. | TropaAI holds its wakes until the agent can work again. |
