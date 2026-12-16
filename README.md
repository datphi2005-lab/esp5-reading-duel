# ESP V Reading Duel

A 1v1 quiz game for **ESP V – English Reading for International Relations (Advanced)**, Units 1–12.
Two players (or two teams) share one screen and answer the same task at the same time.

**Play:** https://datphi2005-lab.github.io/esp5-reading-duel/

## How to play

- Player 1 answers with `A` `S` `D` `F` (= options A B C D), Player 2 with `J` `K` `L` `;`. You can also tap your own coloured buttons.
- Your first answer is locked in and hidden until both sides have answered or time runs out.
- After the reveal, press `Enter` / `Space` (or click **Next task**).

Task types: **Words & expressions** (explain a phrase as used in the article), **Comprehension**, **Main idea** and **Vocab EN → VI**.
In the setup screen you can choose the units, the task types, the number of tasks (10–30) and the seconds per task.

## Scoring

| Event | Points |
|---|---|
| Correct answer | +100 |
| First correct (the faster of the correct answers) | +50 |
| Streak: each correct answer from your 3rd in a row onward | +25 |
| Wrong answer | −25 |
| No answer | 0 |
| Last 3 tasks of the match | ×2 (penalties too) |

**Winner:** by default the side with the most correct tasks wins; if they are tied, the higher points total wins. The setup screen can switch this to "most points wins".

## Editing questions

All questions are in [`questions.js`](questions.js). Each entry has a unit (`u`), a task type (`t`), the question or expression (`q`), the correct answer (`a`), three wrong answers (`w`) and an optional explanation (`e`). The game shuffles the options itself, so always put the correct answer in `a`.

No build step: it is plain HTML/JS, served as-is by GitHub Pages.
