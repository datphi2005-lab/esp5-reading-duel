# ESP V Reading Duel

An online 1v1 game for **ESP V – English Reading for International Relations (Advanced)**, Units 1–12.
Two players (or two teams) on **two computers** answer the same worksheet tasks in writing, then mark each other against a model answer.

**Play:** https://datphi2005-lab.github.io/esp5-reading-duel/

## How to play

1. Player 1 opens the page, types a name and clicks **Create room**, then sends the 5-letter code (or the link) to the opponent.
2. Player 2 opens the page on their own computer, types a name, enters the code and clicks **Join**.
3. The room creator picks the units, how many tasks of each kind, the time per task and the winner rule, then clicks **Start match**.

Tasks follow the **Guide to Study** in each unit, in the same order:

- *(optional)* **Vocabulary (EN → VI)**: give the Vietnamese equivalent
- **I. Words and expressions**: explain the meaning, as used in the article
- **II. Comprehension questions**: answer in your own words
- **III. Summary** *(optional final task)*: summarise the article in a short paragraph

For each task, both players type an answer before the timer ends. Whatever is typed when time runs out is submitted automatically. Then both answers are shown next to a **model answer** split into **key points**. Each player ticks which key points **their own** answer covers and which their **opponent's** answer covers.

The articles are not shown in the game, so have your unit texts open.

## Scoring

| | Points |
|---|---|
| Vocabulary task | 50 |
| Word / expression | 100 |
| Comprehension question | 150 |
| Summary | 300 |

- A task's points are shared equally between its key points. For each key point, your mark is the **average of your own tick and your opponent's tick**: ✓ if you both agree it is covered, ½ if you disagree, ✗ if neither ticks it. Nobody can raise or lower a score alone.
- A task is **correct** when you earn **more than half** of its points. Ticking everything on your own answer is not enough; your opponent has to agree on at least part of it.
- **+25 first to submit**, if that answer is correct.
- **+25 streak bonus** for each correct task from your 3rd in a row onwards.
- **Winner:** most correct tasks; if tied, most points. The room creator can switch this to most points first.

## How it works

Plain HTML/JS, no build step, hosted on GitHub Pages. The two browsers connect directly with WebRTC through [PeerJS](https://peerjs.com/) (its free public broker and relay servers), so no server of our own is needed. The room creator's browser runs the match, so that page must stay open.

## Editing tasks

All tasks are in [`tasks.js`](tasks.js): for each unit, `words`, `comp` and `summary` entries with `q` (the expression or question), `p` (paragraph), `model` (model answer) and `keys` (key points to tick). Vocabulary pairs are in the `VOCAB` list at the end of the file. Model answers are suggestions written from the unit texts and the class's sample answers. Change them freely.
