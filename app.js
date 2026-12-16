// ESP V Reading Duel — game logic. Questions live in questions.js.

const SCORE = {
  correct: 100,     // right answer
  first: 50,        // fastest correct answer on a task
  streak: 25,       // bonus per correct answer from the Nth in a row
  streakFrom: 3,
  wrong: -25,       // wrong answer (no answer = 0)
  finalTasks: 3,    // last N tasks are worth double
  finalMult: 2
};
const KEYS = [
  { codes: ["KeyA", "KeyS", "KeyD", "KeyF"], labels: ["A", "S", "D", "F"] },
  { codes: ["KeyJ", "KeyK", "KeyL", "Semicolon"], labels: ["J", "K", "L", ";"] }
];
const LETTERS = ["A", "B", "C", "D"];
const STORE = "esp5-duel-settings";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let S = null;     // current match
let lastSettings = null;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function show(screen) {
  for (const id of ["setup", "game", "results"]) $(id).hidden = id !== screen;
  window.scrollTo(0, 0);
}

// ───────────────── SETUP ─────────────────
function buildSetup() {
  const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
  const perUnit = {};
  for (const q of QUESTIONS) perUnit[q.u] = (perUnit[q.u] || 0) + 1;

  $("units").innerHTML = Object.entries(UNITS).map(([n, title]) => {
    const on = !saved.units || saved.units.includes(+n);
    return `<label><input type="checkbox" name="unit" value="${n}" ${on ? "checked" : ""}>
      <span><b>Unit ${n}</b> · ${esc(title)} <span class="muted">(${perUnit[n] || 0})</span></span></label>`;
  }).join("");

  $("types").innerHTML = Object.entries(TYPES).map(([k, label]) => {
    const on = !saved.types || saved.types.includes(k);
    return `<label><input type="checkbox" name="type" value="${k}" ${on ? "checked" : ""}> ${esc(label)}</label>`;
  }).join("");

  if (saved.name1) $("name1").value = saved.name1;
  if (saved.name2) $("name2").value = saved.name2;
  for (const k of ["count", "secs", "winRule"]) if (saved[k]) $(k).value = saved[k];

  document.querySelectorAll("#units input, #types input").forEach((el) => el.addEventListener("change", updatePool));
  $("allUnits").onclick = () => { document.querySelectorAll("#units input").forEach((el) => (el.checked = true)); updatePool(); };
  $("noUnits").onclick = () => { document.querySelectorAll("#units input").forEach((el) => (el.checked = false)); updatePool(); };
  $("count").addEventListener("change", updatePool);
  $("startBtn").onclick = () => startMatch(readSettings());
  updatePool();
}

function readSettings() {
  return {
    name1: $("name1").value.trim() || "Player 1",
    name2: $("name2").value.trim() || "Player 2",
    units: [...document.querySelectorAll("#units input:checked")].map((el) => +el.value),
    types: [...document.querySelectorAll("#types input:checked")].map((el) => el.value),
    count: +$("count").value,
    secs: +$("secs").value,
    winRule: $("winRule").value
  };
}

function poolFor(st) {
  return QUESTIONS.filter((q) => st.units.includes(q.u) && st.types.includes(q.t));
}

function updatePool() {
  const st = readSettings();
  const n = poolFor(st).length;
  const info = $("poolInfo");
  if (n === 0) info.textContent = "No questions match — tick at least one unit and one task type.";
  else if (n < st.count) info.textContent = `${n} questions available — the match will have ${n} tasks.`;
  else info.textContent = `${n} questions available. Each match picks ${st.count} at random.`;
  $("startBtn").disabled = n === 0;
}

// ───────────────── MATCH ─────────────────
function newStats() {
  return { points: 0, correct: 0, wrong: 0, none: 0, first: 0, streak: 0, best: 0 };
}

function startMatch(st) {
  const pool = poolFor(st);
  if (!pool.length) return;
  lastSettings = st;
  localStorage.setItem(STORE, JSON.stringify(st));

  const tasks = shuffle(pool).slice(0, Math.min(st.count, pool.length)).map((q) => {
    const opts = shuffle([q.a, ...q.w]);
    return { ...q, opts, ans: opts.indexOf(q.a) };
  });
  S = { ...st, names: [st.name1, st.name2], tasks, i: -1, phase: "idle", stats: [newStats(), newStats()], log: [] };

  for (const p of [0, 1]) {
    $("sName" + (p + 1)).textContent = S.names[p];
    $("pName" + (p + 1)).textContent = S.names[p];
    $("btns" + (p + 1)).innerHTML = LETTERS.map((L, k) =>
      `<button data-p="${p}" data-k="${k}" tabindex="-1">${L}<small>key ${esc(KEYS[p].labels[k])}</small></button>`).join("");
  }
  updateScores();
  show("game");
  nextTask();
}

function isFinal(i) {
  return S.tasks.length >= 6 && i >= S.tasks.length - SCORE.finalTasks;
}

function promptHtml(t) {
  if (t.t === "word") {
    const where = t.p ? (t.p === "title" ? " (title)" : ` (Para ${esc(t.p)})`) : "";
    return `Explain the expression <q>${esc(t.q)}</q>${where}, as used in the article.`;
  }
  if (t.t === "vocab") return `Best Vietnamese equivalent of <q>${esc(t.q)}</q>`;
  return esc(t.q);
}

function nextTask() {
  S.i++;
  if (S.i >= S.tasks.length) return showResults();
  const t = S.tasks[S.i];
  S.cur = { picks: [null, null], start: performance.now(), n: 0 };

  $("taskNum").textContent = `Task ${S.i + 1} / ${S.tasks.length}`;
  $("meta").innerHTML = `<span class="tag">Unit ${t.u}</span><span class="tag">${esc(TYPES[t.t])}</span>` +
    `<span class="muted">${esc(UNITS[t.u])}</span>` + (isFinal(S.i) ? `<span class="tag final">FINAL ×${SCORE.finalMult}</span>` : "");
  $("prompt").innerHTML = promptHtml(t);
  $("opts").innerHTML = t.opts.map((o, k) =>
    `<li id="opt${k}"><span class="L">${LETTERS[k]}</span><span class="txt">${esc(o)}</span></li>`).join("");
  $("explain").hidden = true;
  $("nextBtn").hidden = true;

  for (const p of [0, 1]) {
    $("btns" + (p + 1)).querySelectorAll("button").forEach((b) => (b.disabled = false));
    $("status" + (p + 1)).innerHTML = `<span class="muted">Waiting for answer…</span>`;
  }
  S.phase = "answer";
  clearInterval(S.timer);
  S.timer = setInterval(tick, 100);
  tick();
}

function tick() {
  const left = Math.max(0, S.secs - (performance.now() - S.cur.start) / 1000);
  $("timerFill").style.width = (100 * left / S.secs) + "%";
  $("timer").classList.toggle("low", left <= 5);
  $("timeLeft").textContent = Math.ceil(left) + "s left";
  if (left <= 0) reveal();
}

function pick(p, k) {
  if (!S || S.phase !== "answer" || S.cur.picks[p]) return;
  S.cur.picks[p] = { k, t: performance.now() - S.cur.start, n: ++S.cur.n };   // n = arrival order (breaks exact-time ties)
  $("btns" + (p + 1)).querySelectorAll("button").forEach((b) => (b.disabled = true));
  $("status" + (p + 1)).innerHTML = `<span class="big">🔒 Locked in</span> <span class="muted">(${(S.cur.picks[p].t / 1000).toFixed(1)}s — hidden)</span>`;
  if (S.cur.picks[0] && S.cur.picks[1]) reveal();
}

function reveal() {
  if (S.phase !== "answer") return;
  S.phase = "reveal";
  S.revealedAt = performance.now();
  clearInterval(S.timer);
  $("timeLeft").textContent = "Time’s up / both answered";

  const t = S.tasks[S.i];
  const picks = S.cur.picks;
  const correctOrder = picks.filter((pk) => pk && pk.k === t.ans).map((pk) => pk.n);
  const firstN = correctOrder.length ? Math.min(...correctOrder) : null;
  const mult = isFinal(S.i) ? SCORE.finalMult : 1;

  const res = [0, 1].map((p) => {
    const st = S.stats[p], pk = picks[p];
    const parts = [];
    let pts = 0, verdict;
    if (!pk) {
      st.none++; st.streak = 0; verdict = "none";
    } else if (pk.k !== t.ans) {
      st.wrong++; st.streak = 0; verdict = "wrong";
      pts = SCORE.wrong; parts.push(`${SCORE.wrong} wrong`);
    } else {
      st.correct++; st.streak++; st.best = Math.max(st.best, st.streak); verdict = "correct";
      pts = SCORE.correct; parts.push(`+${SCORE.correct} correct`);
      if (pk.n === firstN) { pts += SCORE.first; st.first++; parts.push(`+${SCORE.first} first`); }
      if (st.streak >= SCORE.streakFrom) { pts += SCORE.streak; parts.push(`+${SCORE.streak} streak (${st.streak} in a row)`); }
    }
    if (mult > 1 && pts !== 0) { pts *= mult; parts.push(`×${mult} final`); }
    st.points += pts;
    return { pk, pts, parts, verdict };
  });
  S.log.push({ t, res });

  // highlight options
  $("opt" + t.ans).classList.add("correct");
  res.forEach((r, p) => {
    if (!r.pk) return;
    const li = $("opt" + r.pk.k);
    if (r.pk.k !== t.ans) li.classList.add("wrongpick");
    li.insertAdjacentHTML("beforeend", `<span class="chip c${p + 1}">${esc(S.names[p])}</span>`);
  });

  // per-player result
  res.forEach((r, p) => {
    let html;
    if (r.verdict === "none") html = `<span class="big muted">⏱ No answer</span> · 0`;
    else {
      const head = r.verdict === "correct"
        ? `<span class="big ok">✓ Correct (${LETTERS[r.pk.k]})</span>`
        : `<span class="big bad">✗ Wrong (${LETTERS[r.pk.k]})</span>`;
      const sign = r.pts > 0 ? "+" : "";
      html = `${head} · <b>${sign}${r.pts}</b> <span class="muted">· ${(r.pk.t / 1000).toFixed(1)}s</span><br><span class="muted">${r.parts.join(", ")}</span>`;
    }
    $("status" + (p + 1)).innerHTML = html;
    $("btns" + (p + 1)).querySelectorAll("button").forEach((b) => (b.disabled = true));
  });

  const ex = `<b>Answer: ${LETTERS[t.ans]}.</b> ${esc(t.a)}` + (t.e ? `<br><span class="muted">${esc(t.e)}</span>` : "");
  $("explain").innerHTML = ex;
  $("explain").hidden = false;
  $("nextBtn").textContent = S.i + 1 >= S.tasks.length ? "See results ▶" : "Next task ▶";
  $("nextBtn").hidden = false;
  updateScores();
}

function updateScores() {
  for (const p of [0, 1]) {
    const st = S.stats[p];
    $("sPts" + (p + 1)).textContent = st.points;
    $("sSub" + (p + 1)).textContent = `✓ ${st.correct} correct` + (st.streak >= 2 ? ` · 🔥 ${st.streak} in a row` : "");
  }
}

// ───────────────── RESULTS ─────────────────
function decide() {
  const [a, b] = S.stats;
  const order = S.winRule === "points" ? ["points", "correct"] : ["correct", "points"];
  const label = { correct: "correct tasks", points: "points" };
  for (const k of order) {
    if (a[k] !== b[k]) {
      const w = a[k] > b[k] ? 0 : 1;
      const reason = k === order[0]
        ? `${label[k]}: ${a[k]} – ${b[k]}`
        : `tied on ${label[order[0]]} (${a[order[0]]} – ${b[order[0]]}), won on ${label[k]}: ${a[k]} – ${b[k]}`;
      return { w, reason };
    }
  }
  return { w: -1, reason: `same ${label[order[0]]} and same ${label[order[1]]}` };
}

function showResults() {
  clearInterval(S.timer);
  S.phase = "done";
  const d = decide();
  $("winner").innerHTML = d.w < 0 ? "🤝 It’s a draw!" : `🏆 <span class="p${d.w + 1}">${esc(S.names[d.w])}</span> wins!`;
  $("winReason").textContent = d.reason.charAt(0).toUpperCase() + d.reason.slice(1);

  for (const p of [0, 1]) {
    $("rName" + (p + 1)).textContent = S.names[p];
    $("rvName" + (p + 1)).textContent = S.names[p];
  }
  const rows = [
    ["Points", "points"], ["Correct tasks", "correct"], ["Wrong answers", "wrong"],
    ["No answer", "none"], ["First-correct bonuses", "first"], ["Best streak", "best"]
  ];
  $("statsBody").innerHTML = rows.map(([lab, k]) =>
    `<tr><td>${lab}</td><td class="num"><b>${S.stats[0][k]}</b></td><td class="num"><b>${S.stats[1][k]}</b></td></tr>`).join("");

  $("reviewBody").innerHTML = S.log.map(({ t, res }, i) => {
    const cell = (r) => {
      if (!r.pk) return `<span class="muted">—</span> 0`;
      const mark = r.verdict === "correct" ? `<span class="ok">✓ ${LETTERS[r.pk.k]}</span>` : `<span class="bad">✗ ${LETTERS[r.pk.k]}</span>`;
      return `${mark} ${r.pts > 0 ? "+" : ""}${r.pts}`;
    };
    const short = t.q;
    return `<tr><td>${i + 1}</td><td><span class="muted">U${t.u} · ${esc(TYPES[t.t])}</span><br>${esc(short)}</td>` +
      `<td>${LETTERS[t.ans]}. ${esc(t.a)}</td><td>${cell(res[0])}</td><td>${cell(res[1])}</td></tr>`;
  }).join("");
  show("results");
}

// ───────────────── INPUT ─────────────────
document.addEventListener("keydown", (e) => {
  if (!S || $("game").hidden || e.repeat) return;
  if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (S.phase === "answer") {
    for (const p of [0, 1]) {
      const k = KEYS[p].codes.indexOf(e.code);
      if (k >= 0) { e.preventDefault(); pick(p, k); }
    }
  } else if (S.phase === "reveal" && (e.code === "Enter" || e.code === "Space" || e.code === "NumpadEnter")) {
    e.preventDefault();
    if (performance.now() - S.revealedAt > 600) nextTask();   // small guard against skipping by accident
  }
});

document.addEventListener("click", (e) => {
  const b = e.target.closest(".btns button");
  if (b && !b.disabled) pick(+b.dataset.p, +b.dataset.k);
});

$("nextBtn").onclick = () => { if (S && S.phase === "reveal") nextTask(); };
$("quitBtn").onclick = () => {
  if (confirm("Quit this match? Scores will be lost.")) { clearInterval(S.timer); S = null; show("setup"); }
};
$("rematchBtn").onclick = () => startMatch(lastSettings);
$("setupBtn").onclick = () => { S = null; show("setup"); updatePool(); };

buildSetup();
