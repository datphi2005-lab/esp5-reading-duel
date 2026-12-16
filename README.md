# ESP V Reading Duel

An online 1v1 game for **ESP V – English Reading for International Relations (Advanced)**, Units 1–12.
Two players (or two teams) on **two computers** answer the same worksheet tasks in writing; the game marks both answers automatically against a model answer.

**Play:** https://datphi2005-lab.github.io/esp5-reading-duel/

## How to play

1. Player 1 opens the page, types a name and clicks **Create room**, then sends the 5-letter code (or the link) to the opponent.
2. Player 2 opens the page on their own computer, types a name, enters the code and clicks **Join**.
3. The room creator picks the units, how many tasks of each kind, the time per task and the winner rule, then clicks **Start match**.

| Time setting | Vocabulary | Expression | Comprehension question | Summary |
|---|---|---|---|---|
| Short | 30 s | 1 min | 3 min | 10 min |
| **Normal** (default) | 45 s | 1.5 min | **5 min** | **15 min** |
| Long | 1 min | 2.5 min | 7 min | 20 min |

Tasks follow the **Guide to Study** in each unit, in the same order:

- *(optional)* **Vocabulary (EN → VI)**: give the Vietnamese equivalent
- **I. Words and expressions**: explain the meaning, as used in the article
- **II. Comprehension questions**: answer in your own words
- **III. Summary** *(optional final task)*: summarise the article in a paragraph of about 250 words

For each task, both players type an answer before the timer ends. Whatever is typed when time runs out is submitted automatically. Then the game **marks both answers automatically**: the model answer is split into **key points**, and an answer earns a key point when it contains that point's key words or close synonyms. Both players are marked by exactly the same rules.

**Fail-safe:** if the automatic mark is wrong, either player can press **Suggest a correction** on any answer and tick the key points it really covers. The change only counts if the **other player accepts** it, so a mark changes only when both players agree.

The articles are not shown in the game, so have your unit texts open.

## Reviewing answers

At the end of a match, the results page lists every task with both answers, which key points each answer got, the points, any agreed corrections and the model answer.

- **Past matches:** every finished match is saved on each player's computer (in the browser) and listed on the home page. Click **Review** to open it again any time.
- **Print / save as PDF** and **Download review** (a single HTML file you can open or send to classmates) are on the review page.

## Scoring

| | Points |
|---|---|
| Vocabulary task | 50 |
| Word / expression | 100 |
| Comprehension question | 150 |
| Summary | 300 |

- A task's points are shared equally between its key points (like the teacher's −0.5 for an explanation that only gets half the meaning).
- A task is **correct** when the answer earns **at least half** of its key points.
- **+25 first to submit**, if that answer is correct.
- **+25 streak bonus** for each correct task from your 3rd in a row onwards.
- **Winner:** most correct tasks; if tied, most points. The room creator can switch this to most points first.

## How it works

Plain HTML/JS, no build step, hosted on GitHub Pages. The two browsers connect directly with WebRTC through [PeerJS](https://peerjs.com/) (its free public broker and relay servers), so no server of our own is needed. The room creator's browser runs the match, so that page must stay open.

## Editing tasks

All tasks are in [`tasks.js`](tasks.js): for each unit, `words`, `comp` and `summary` entries with `q` (the expression or question), `p` (paragraph), `model` (model answer) and `keys` (key points). Vocabulary pairs are in the `VOCAB` list at the end of the file. Model answers are suggestions written from the unit texts and the class's sample answers.

The marking rules are in [`marking.js`](marking.js): one rule per key point, in the same order as `keys`. The syntax is explained at the top of the file (for example `retaliat*, hit back & china*` means "retaliate/retaliation or hit back, and China"). If you change a key point, change its rule too. Every model answer is checked to earn full marks under its own rules.

The automatic marking was tested on real class answers for Units 3, 5, 7 and 11. It gives half marks where the teacher took off 0.5, and 1 of 3 key points to the answer the teacher took a full point off. Keyword marking can still miss an unusual paraphrase or be fooled by a list of keywords, which is what the both-agree correction is for.
