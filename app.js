// ESP V Reading Duel — online 1v1 over WebRTC (PeerJS).
// tasks.js = the tasks and model answers, marking.js = the automatic marking rules.
// The player who creates the room ("host", player 0) runs the match; the joiner (player 1) sends
// actions to the host and receives the match state back.

const PREFIX = "esp5duel-v1-";
const APP_VERSION = 3;     // bump together with the ?v= in index.html when the match protocol changes
const VERSION_MSG = "You and your opponent have different versions of the game open. Both of you: reload the page (Ctrl+Shift+R on Windows, Cmd+Shift+R on Mac), then create / join the room again.";
const TIMES = {
  short: { vocab: 30, word: 60, comp: 180, summary: 600 },     // question 3 min, summary 10 min
  normal: { vocab: 45, word: 90, comp: 300, summary: 900 },    // question 5 min, summary 15 min
  long: { vocab: 60, word: 150, comp: 420, summary: 1200 }     // question 7 min, summary 20 min
};
const GRACE_MS = 2500;     // wait for a late auto-submitted answer from the other computer
const BONUS = { speed: 25, streak: 25, streakFrom: 3 };
const PASS = 0.5;          // a task is correct when the answer earns at least this share of its key points
const NAME_KEY = "esp5-duel-name";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const NET = { peer: null, conn: null, host: false, code: "" };
let G = null;          // match state (host: the real one; joiner: last copy received)
let ME = 0;            // 0 = host, 1 = joiner
let builtKey = "";     // which screen is currently drawn
let shownRev = -1;     // which version of the current result is drawn
let myDeadline = 0;    // local clock time when the answer phase ends
let autoSent = "";     // task for which we already auto-submitted
let editing = null;    // index of the answer whose correction editor is open (or null)

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function taskData(ref) {
  const U = UNITS[ref.u];
  if (ref.t === "vocab") return U.vocab[ref.k];
  if (ref.t === "word") return U.words[ref.k];
  if (ref.t === "comp") return U.comp[ref.k];
  return U.summary;
}
function newStats() { return { points: 0, correct: 0, missed: 0, blank: 0, speed: 0, streak: 0, best: 0, changed: 0 }; }
function defaultSettings() {
  return { units: Object.keys(UNITS).map(Number), nVocab: 0, nWords: 3, nComp: 3, summary: true, time: "normal", winRule: "correct" };
}
function countTasks(st) {
  let v = 0, w = 0, c = 0;
  for (const u of st.units) { v += UNITS[u].vocab.length; w += UNITS[u].words.length; c += UNITS[u].comp.length; }
  return { vocab: Math.min(v, st.nVocab || 0), words: Math.min(w, st.nWords), comp: Math.min(c, st.nComp), summary: st.summary && st.units.length ? 1 : 0 };
}

// ───────────────────────── NETWORK ─────────────────────────
function makeCode() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => c[Math.floor(Math.random() * c.length)]).join("");
}
function myNameValue() {
  const n = $("myName").value.trim().slice(0, 30);
  if (n) localStorage.setItem(NAME_KEY, n);
  return n;
}
function homeMsg(text, err) { $("homeMsg").textContent = text; $("homeMsg").className = "msg" + (err ? " err" : ""); }

function createRoom() {
  const name = myNameValue();
  if (!name) return homeMsg("Type your name first.", true);
  if (typeof Peer === "undefined") return homeMsg("Could not load the connection library — check your internet connection and reload.", true);
  homeMsg("Creating room…");
  NET.host = true; ME = 0; NET.code = makeCode();
  const peer = new Peer(PREFIX + NET.code);
  NET.peer = peer;
  peer.on("open", () => {
    G = { phase: "lobby", players: [{ name }, null], settings: defaultSettings(), tasks: [], i: -1,
          answers: [null, null], ready: [false, false], stats: [newStats(), newStats()], log: [], n: 0, proposal: null, notice: null };
    homeMsg("");
    history.replaceState(null, "", location.pathname);
    render();
  });
  peer.on("connection", (conn) => {
    if (NET.conn && NET.conn.open) {
      conn.on("open", () => { conn.send({ err: "This room already has two players." }); setTimeout(() => conn.close(), 500); });
      return;
    }
    NET.conn = conn;
    conn.on("data", (d) => hostHandle(1, d));
    conn.on("close", () => opponentLeft(conn));
    conn.on("error", () => opponentLeft(conn));
  });
  peer.on("disconnected", () => { if (!peer.destroyed) peer.reconnect(); });
  peer.on("error", (e) => {
    if (e.type === "unavailable-id") { peer.destroy(); createRoom(); return; }
    if (!G) homeMsg("Connection error (" + e.type + "). Check your internet and try again.", true);
  });
}

function joinRoom(code) {
  const name = myNameValue();
  if (!name) return homeMsg("Type your name first.", true);
  code = (code || "").trim().toUpperCase();
  if (code.length !== 5) return homeMsg("The room code has 5 letters.", true);
  if (typeof Peer === "undefined") return homeMsg("Could not load the connection library — check your internet connection and reload.", true);
  homeMsg("Connecting to room " + code + "…");
  NET.host = false; ME = 1; NET.code = code;
  const peer = new Peer();
  NET.peer = peer;
  const timeout = setTimeout(() => { if (!G) { homeMsg("Could not reach room " + code + ". Check the code and that your opponent’s page is still open.", true); cleanup(); } }, 15000);
  peer.on("open", () => {
    const conn = peer.connect(PREFIX + code, { reliable: true });
    NET.conn = conn;
    conn.on("open", () => conn.send({ a: "hello", name, v: APP_VERSION }));
    conn.on("data", (d) => {
      if (d.err) { clearTimeout(timeout); homeMsg(d.err, true); cleanup(); return; }
      if (d.s) {
        clearTimeout(timeout);
        if (d.s.version !== APP_VERSION) { homeMsg(VERSION_MSG, true); cleanup(); showSection("home"); return; }
        G = d.s; render();
      }
    });
    conn.on("close", () => hostLeft());
    conn.on("error", () => hostLeft());
  });
  peer.on("error", (e) => {
    clearTimeout(timeout);
    if (e.type === "peer-unavailable") homeMsg("Room " + code + " not found. Check the code — the creator’s page must stay open.", true);
    else if (!G) homeMsg("Connection error (" + e.type + "). Check your internet and try again.", true);
    if (!G) cleanup();
  });
}

function send(obj) { if (NET.conn && NET.conn.open) NET.conn.send(obj); }

// Everyone (host included) acts through this: the host applies it, the joiner forwards it.
function act(d) { if (NET.host) hostHandle(0, d); else send(d); }

function cleanup() {
  const conn = NET.conn, peer = NET.peer;
  NET.conn = null; NET.peer = null; G = null; builtKey = ""; editing = null;
  try { conn && conn.close(); } catch (e) {}
  try { peer && peer.destroy(); } catch (e) {}
}
function goHome() { cleanup(); $("banner").hidden = true; showSection("home"); history.replaceState(null, "", location.pathname); }

function opponentLeft(conn) {
  if (!NET.host || !G || conn !== NET.conn) return;
  NET.conn = null;
  const wasPlaying = G.phase !== "lobby";
  G.players[1] = null;
  resetToLobby();
  showBanner(wasPlaying ? "Your opponent disconnected — the match was cancelled. Share the code again to play."
                        : "Your opponent left the room.", false);
  render();
}
function hostLeft() {
  if (NET.host || !G) return;
  showBanner("Lost connection to the room (the creator left or the internet dropped).", true);
}
function showBanner(text, homeButton) {
  $("bannerText").textContent = text;
  $("bannerBtn").hidden = !homeButton;
  $("banner").hidden = false;
  if (!homeButton) setTimeout(() => ($("banner").hidden = true), 8000);
}

// ───────────────────────── HOST: MATCH LOGIC ─────────────────────────
function hostHandle(p, d) {
  if (!G || !d || !d.a) return;
  const L = G.log[G.log.length - 1];
  switch (d.a) {
    case "hello":
      if (p === 1 && d.v !== APP_VERSION) {   // an old cached copy of the game: refuse instead of breaking mid-match
        const conn = NET.conn;
        send({ err: VERSION_MSG });
        NET.conn = null;
        setTimeout(() => { try { conn.close(); } catch (e) {} }, 800);
        showBanner("Your opponent has a different version of the game open — they need to reload the page and join again.", false);
        return;
      }
      if (p === 1) G.players[1] = { name: String(d.name || "Player 2").slice(0, 30) };
      break;
    case "settings":
      if (p === 0 && G.phase === "lobby") G.settings = d.settings;
      break;
    case "start":
      if (p === 0 && G.phase === "lobby" && G.players[1]) startMatch();
      break;
    case "answer":
      if (G.phase === "answer" && !G.answers[p]) {
        G.answers[p] = { text: String(d.text || "").slice(0, 5000), n: ++G.n };
        if (G.answers[0] && G.answers[1]) finishTask();
      }
      break;
    case "propose":   // suggest new ticks for one answer; applies only if the OTHER player accepts
      if (G.phase === "result" && !G.proposal && (d.target === 0 || d.target === 1) && !L.blank[d.target]) {
        const n = taskData(L.ref).keys.length;
        const per = Array.from({ length: n }, (_, k) => (d.per && d.per[k] ? 1 : 0));
        if (per.some((x, k) => x !== L.per[d.target][k])) G.proposal = { by: p, target: d.target, per };
      }
      break;
    case "cancel":
      if (G.proposal && G.proposal.by === p) G.proposal = null;
      break;
    case "respond":
      if (G.proposal && G.proposal.by !== p) {
        const pr = G.proposal;
        if (d.accept) { L.per[pr.target] = pr.per; L.changed[pr.target] = true; L.rev++; recomputeStats(); }
        G.notice = { text: `${G.players[p].name} ${d.accept ? "accepted" : "rejected"} the correction to ${pr.target === p ? "their own" : G.players[pr.target].name + "’s"} answer.`, id: Date.now() };
        G.proposal = null;
        if (G.ready[0] && G.ready[1]) nextTask();
      }
      break;
    case "ready":
      if (G.phase === "result" && !G.ready[p]) {
        G.ready[p] = true;
        if (G.ready[0] && G.ready[1] && !G.proposal) nextTask();
      }
      break;
    case "again":
      if (p === 0 && G.phase === "final") resetToLobby();
      break;
  }
  broadcast();
}

function resetToLobby() {
  Object.assign(G, { phase: "lobby", tasks: [], i: -1, answers: [null, null], ready: [false, false],
                     stats: [newStats(), newStats()], log: [], n: 0, proposal: null, notice: null });
}

function startMatch() {
  const st = G.settings;
  const vocab = [], words = [], comps = [];
  for (const u of st.units) {
    UNITS[u].vocab.forEach((_, k) => vocab.push({ t: "vocab", u, k }));
    UNITS[u].words.forEach((_, k) => words.push({ t: "word", u, k }));
    UNITS[u].comp.forEach((_, k) => comps.push({ t: "comp", u, k }));
  }
  const byOrder = (a, b) => a.u - b.u || a.k - b.k;   // keep the worksheet order
  const tasks = [...shuffle(vocab).slice(0, st.nVocab || 0).sort(byOrder), ...shuffle(words).slice(0, st.nWords).sort(byOrder),
                 ...shuffle(comps).slice(0, st.nComp).sort(byOrder)];
  if (st.summary && st.units.length) tasks.push({ t: "summary", u: st.units[Math.floor(Math.random() * st.units.length)] });
  if (!tasks.length) return;
  Object.assign(G, { tasks, i: -1, stats: [newStats(), newStats()], log: [], matchId: `${Date.now()}-${NET.code}`, startedAt: Date.now() });
  nextTask();
}

function nextTask() {
  G.i++;
  G.proposal = null;
  G.notice = null;
  if (G.i >= G.tasks.length) { G.phase = "final"; return; }
  const secs = TIMES[G.settings.time][G.tasks[G.i].t];
  Object.assign(G, { phase: "answer", answers: [null, null], ready: [false, false], limit: secs, deadline: Date.now() + secs * 1000 });
}

// Both answered (or time is up): mark both answers automatically.
function finishTask() {
  for (const p of [0, 1]) if (!G.answers[p]) G.answers[p] = { text: "", n: 999 };
  const ref = G.tasks[G.i], td = taskData(ref);
  const texts = G.answers.map((a) => a.text);
  const blank = texts.map((t) => !t.trim());
  const per = texts.map((t) => autoMark(ref, td, t));
  const firstP = [0, 1].filter((p) => !blank[p]).sort((a, b) => G.answers[a].n - G.answers[b].n)[0];
  G.log.push({ ref, answers: texts, blank, auto: per.map((x) => x.slice()), per, changed: [false, false], firstP: firstP ?? -1, rev: 0 });
  recomputeStats();
  G.phase = "result";
}

// Points, correct tasks, streaks and bonuses are always recomputed from the marks in the log,
// so an agreed correction updates everything that depends on it.
function recomputeStats() {
  const stats = [newStats(), newStats()];
  for (const L of G.log) {
    const td = taskData(L.ref), value = TASK_TYPES[L.ref.t].value, n = td.keys.length;
    L.res = [0, 1].map((p) => {
      const st = stats[p];
      const frac = L.per[p].reduce((a, b) => a + b, 0) / n;
      const base = Math.round(value * frac);
      let pts = base;
      const parts = [`${base} / ${value} for key points`];
      const ok = !L.blank[p] && frac >= PASS - 1e-9;
      if (L.blank[p]) { st.blank++; st.streak = 0; }
      else if (ok) {
        st.correct++; st.streak++; st.best = Math.max(st.best, st.streak);
        if (p === L.firstP) { pts += BONUS.speed; st.speed++; parts.push(`+${BONUS.speed} first to submit`); }
        if (st.streak >= BONUS.streakFrom) { pts += BONUS.streak; parts.push(`+${BONUS.streak} streak (${st.streak} in a row)`); }
      } else { st.missed++; st.streak = 0; }
      if (L.changed[p]) st.changed++;
      st.points += pts;
      return { pts, parts, ok };
    });
  }
  G.stats = stats;
}

// What the players may see right now: answers stay hidden while writing.
function viewFor() {
  const v = JSON.parse(JSON.stringify(G));
  if (v.phase === "answer") v.answers = v.answers.map((a) => (a ? { submitted: true } : null));
  delete v.deadline;
  v.version = APP_VERSION;
  v.remaining = v.phase === "answer" ? G.deadline - Date.now() : 0;
  return v;
}

function broadcast() {
  send({ s: viewFor() });
  render();
}

// Host clock: end the answer phase when time is up, even if a player never answers.
setInterval(() => {
  if (!NET.host || !G) return;
  if (G.phase === "answer" && Date.now() > G.deadline + GRACE_MS) { finishTask(); broadcast(); }
}, 250);

// ───────────────────────── RENDERING ─────────────────────────
function showSection(id) {
  for (const s of ["home", "lobby", "play", "final"]) $(s).hidden = s !== id;
  if (id === "home") renderHistory();
}
function nameOf(v, p) { return v.players[p] ? v.players[p].name : "…"; }
function you(p) { return p === ME ? " (you)" : ""; }
function currentView() { return G ? (NET.host ? viewFor() : G) : null; }

function render() {
  const v = currentView();
  if (!v) { showSection("home"); return; }
  if (!["lobby", "answer", "result", "final"].includes(v.phase)) { showBanner(VERSION_MSG, true); return; }
  const key = v.phase === "lobby" ? "lobby" : v.phase === "final" ? "final" : v.phase + "-" + v.i;
  if (key !== builtKey) {
    builtKey = key;
    shownRev = -1;
    editing = null;
    if (v.phase === "answer") myDeadline = Date.now() + Math.max(0, v.remaining);
    build(v);
  }
  update(v);
}

function build(v) {
  if (v.phase === "lobby") return buildLobby(v);
  if (v.phase === "final") return buildFinal(v);
  showSection("play");
  window.scrollTo(0, 0);
  const ref = v.tasks[v.i], td = taskData(ref), U = UNITS[ref.u];
  for (const p of [0, 1]) $("sName" + p).textContent = nameOf(v, p) + you(p);
  $("taskNum").textContent = `Task ${v.i + 1} / ${v.tasks.length}`;
  $("meta").innerHTML = `<span class="tag sec">${esc(TASK_TYPES[ref.t].label)}</span><span class="tag">Unit ${ref.u}</span><span class="muted">${esc(U.title)}</span>`;
  if (ref.t === "vocab") {
    $("instr").textContent = "Give the Vietnamese equivalent of this word / expression, as used in the article.";
    $("item").innerHTML = `<span class="expr">${esc(td.q)}</span>`;
  } else if (ref.t === "word") {
    $("instr").textContent = "Explain the meaning of the following expression, as used in the article.";
    $("item").innerHTML = `<span class="expr">${esc(td.q)}</span> <span class="muted" style="font-weight:400">(${td.p === "title" ? "title" : "Paragraph " + esc(td.p)})</span>`;
  } else if (ref.t === "comp") {
    $("instr").textContent = "Answer the following question in your own words.";
    $("item").textContent = td.q;
  } else {
    $("instr").textContent = "Summarise the article in a paragraph of about 250 words, covering its main ideas.";
    $("item").innerHTML = `Unit ${ref.u}: <span class="expr">${esc(U.title)}</span>`;
  }

  $("answerArea").hidden = v.phase !== "answer";
  $("resultArea").hidden = v.phase !== "result";

  if (v.phase === "answer") {
    $("ans").value = "";
    $("ans").disabled = false;
    $("ans").rows = ref.t === "summary" ? 14 : ref.t === "comp" ? 7 : ref.t === "vocab" ? 2 : 3;
    $("submitBtn").disabled = false;
    $("wc").textContent = "0 words";
    setTimeout(() => $("ans").focus(), 50);
  }
  if (v.phase === "result") {
    $("resultArea").innerHTML = `<div class="two" id="sides"></div>
      <div id="proposalBox"></div>
      <div style="margin-top:12px">${modelHtml(td)}</div>
      <div class="actions"><span id="readyStatus" class="muted"></span>
        <button class="primary" id="readyBtn">${v.i + 1 >= v.tasks.length ? "See final results ▶" : "Next task ▶"}</button></div>`;
    $("readyBtn").onclick = () => { act({ a: "ready" }); $("readyBtn").disabled = true; };
  }
}

function answerHtml(text) {
  return text && text.trim() ? `<div class="answerbox">${esc(text)}</div>` : `<div class="answerbox blank">No answer</div>`;
}
function modelHtml(td) {
  return `<div class="model"><b>Model answer</b>${td.p ? ` <span class="muted">(Para ${esc(td.p)})</span>` : ""}<br>${esc(td.model)}
    <div style="margin-top:6px"><b>Key points</b></div><ol style="margin:2px 0 0;padding-left:22px">${td.keys.map((k) => `<li>${esc(k)}</li>`).join("")}</ol></div>`;
}

// One player's answer on the result screen: auto-marked key points, points, and the correction editor.
function sideHtml(v, L, td, p) {
  const r = L.res[p];
  const opp = 1 - ME;
  let marks;
  if (editing === p) {
    marks = `<div class="muted" style="margin:8px 0 4px">Tick the key points this answer really covers:</div>
      <ul class="kp">${td.keys.map((k, i) => `<li><label><input type="checkbox" data-k="${i}" ${L.per[p][i] ? "checked" : ""}> ${esc(k)}</label></li>`).join("")}</ul>
      <div class="actions" style="justify-content:flex-start"><button class="primary small" data-send="${p}">Send to ${esc(nameOf(v, opp))} for approval</button>
      <button class="small" data-close="1">Cancel</button></div>`;
  } else {
    marks = td.keys.map((k, i) => `<div><span class="mk ${L.per[p][i] ? "y" : "n"}">${L.per[p][i] ? "✓" : "✗"}</span>${esc(k)}</div>`).join("");
  }
  const verdict = L.blank[p] ? `<span class="verdict bad">No answer</span>` : r.ok ? `<span class="verdict ok">✓ Correct</span>` : `<span class="verdict bad">✗ Not enough</span>`;
  const how = L.changed[p] ? "marks changed by agreement" : "auto-marked";
  const canSuggest = !L.blank[p] && editing === null && !v.proposal && !(v.ready[0] && v.ready[1]);
  return `<div class="side p${p}"><h3 class="c${p}">${esc(nameOf(v, p) + you(p))}</h3>${answerHtml(L.answers[p])}
    <div style="margin-top:8px">${marks}</div>
    <div style="margin-top:8px">${verdict} · <b>+${r.pts}</b><br><span class="muted">${r.parts.join(", ")} · ${how}</span></div>
    ${canSuggest ? `<div style="margin-top:8px"><button class="small" data-edit="${p}">✎ Suggest a correction</button></div>` : ""}</div>`;
}

function drawSides(v) {
  const L = v.log[v.log.length - 1], td = taskData(L.ref);
  $("sides").innerHTML = sideHtml(v, L, td, 0) + sideHtml(v, L, td, 1);
}

function drawProposal(v) {
  const box = $("proposalBox");
  const pr = v.proposal;
  let html = "";
  if (v.notice && Date.now() - v.notice.id < 15000) html += `<p class="muted" style="margin:10px 0 0">${esc(v.notice.text)}</p>`;
  if (pr) {
    const L = v.log[v.log.length - 1], td = taskData(L.ref);
    const whose = pr.target === ME ? "your" : pr.target === pr.by ? "their own" : `${nameOf(v, pr.target)}’s`;
    const changes = td.keys.map((k, i) => (pr.per[i] !== L.per[pr.target][i]
      ? `<li>${esc(k)}: <b>${L.per[pr.target][i] ? "✓" : "✗"} → ${pr.per[i] ? "✓" : "✗"}</b></li>` : "")).join("");
    if (pr.by === ME) {
      html += `<div class="card" style="border-color:#ca8a04;background:#fefce8">Waiting for ${esc(nameOf(v, 1 - ME))} to accept your correction to ${pr.target === ME ? "your" : esc(nameOf(v, pr.target)) + "’s"} answer:<ul style="margin:6px 0">${changes}</ul>
        <button class="small" id="cancelProp">Withdraw</button></div>`;
    } else {
      html += `<div class="card" style="border-color:#ca8a04;background:#fefce8"><b>${esc(nameOf(v, pr.by))}</b> suggests changing the marks on ${esc(whose)} answer:<ul style="margin:6px 0">${changes}</ul>
        <span class="muted">The change only counts if you accept.</span>
        <div class="actions" style="justify-content:flex-start"><button class="primary small" id="acceptProp">Accept</button><button class="small" id="rejectProp">Reject</button></div></div>`;
    }
  }
  box.innerHTML = html;
  if ($("cancelProp")) $("cancelProp").onclick = () => act({ a: "cancel" });
  if ($("acceptProp")) $("acceptProp").onclick = () => act({ a: "respond", accept: true });
  if ($("rejectProp")) $("rejectProp").onclick = () => act({ a: "respond", accept: false });
}

function update(v) {
  if (v.phase === "lobby") return updateLobby(v);
  if (v.phase === "final") return;
  for (const p of [0, 1]) {
    const st = v.stats[p];
    $("sPts" + p).textContent = st.points;
    $("sSub" + p).textContent = `✓ ${st.correct} correct` + (st.streak >= 2 ? ` · 🔥 ${st.streak} in a row` : "");
  }
  const opp = 1 - ME, oppName = nameOf(v, opp);
  if (v.phase === "answer") {
    const mine = v.answers[ME], theirs = v.answers[opp];
    if (mine) { $("ans").disabled = true; $("submitBtn").disabled = true; }
    $("answerStatus").innerHTML = (mine ? `<b class="ok">✓ Submitted</b> · ` : "") +
      `<span class="muted">${esc(oppName)} ${theirs ? "has submitted" : "is writing…"}</span>`;
  } else if (v.phase === "result") {
    const L = v.log[v.log.length - 1];
    const sig = L.rev + "|" + JSON.stringify(v.proposal) + "|" + (v.ready[0] && v.ready[1]) + "|" + editing;
    if (sig !== shownRev) { shownRev = sig; drawSides(v); }
    drawProposal(v);
    let status = v.ready[opp] ? `${oppName} is ready` : `Waiting for ${oppName}…`;
    if (v.proposal && v.ready[0] && v.ready[1]) status = "Waiting for the correction to be accepted or rejected…";
    $("readyStatus").textContent = status;
    $("readyBtn").disabled = !!v.ready[ME];
  }
}

// Timer + auto-submit when time runs out.
setInterval(() => {
  const phase = G ? G.phase : null;
  if (phase !== "answer") { $("timeLeft").textContent = ""; $("timerFill").style.width = "0%"; return; }
  const left = Math.max(0, (myDeadline - Date.now()) / 1000);
  $("timerFill").style.width = Math.min(100, (100 * left) / (G.limit || 1)) + "%";
  $("timer").classList.toggle("low", left <= 10);
  const secs = Math.ceil(left);
  $("timeLeft").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} left`;
  const key = "answer-" + G.i;
  if (left <= 0 && autoSent !== key) {
    const view = currentView();
    if (!view.answers[ME]) { autoSent = key; submitAnswer(); }
  }
}, 250);

function submitAnswer() {
  if ($("submitBtn").disabled) return;
  act({ a: "answer", text: $("ans").value });
  $("ans").disabled = true;
  $("submitBtn").disabled = true;
}

// Correction editor buttons (inside the redrawn result area).
document.addEventListener("click", (e) => {
  const t = e.target;
  if (!G || G.phase !== "result") return;
  if (t.dataset.edit !== undefined) { editing = +t.dataset.edit; render(); }
  else if (t.dataset.close !== undefined) { editing = null; render(); }
  else if (t.dataset.send !== undefined) {
    const target = +t.dataset.send;
    const per = [...document.querySelectorAll("#sides input[data-k]")].reduce((arr, el) => { arr[+el.dataset.k] = el.checked ? 1 : 0; return arr; }, []);
    editing = null;
    act({ a: "propose", target, per });
    render();
  }
});

// ───────── lobby ─────────
function buildLobby(v) {
  showSection("lobby");
  $("roomCode").textContent = NET.code;
  $("roomLink").value = `${location.origin}${location.pathname}?room=${NET.code}`;
  $("settingsForm").hidden = !NET.host;
  $("settingsView").hidden = NET.host;
  $("startBtn").hidden = !NET.host;
  $("settingsNote").textContent = NET.host ? "" : "(chosen by the room creator)";
  if (!NET.host) return;
  const st = v.settings;
  $("unitBoxes").innerHTML = Object.entries(UNITS).map(([n, U]) =>
    `<label><input type="checkbox" value="${n}" ${st.units.includes(+n) ? "checked" : ""}>
      <span><b>Unit ${n}</b> · ${esc(U.title)} <span class="muted">(${U.words.length} expr. + ${U.comp.length} q. + ${U.vocab.length} vocab)</span></span></label>`).join("");
  $("nVocab").innerHTML = Array.from({ length: 11 }, (_, i) => `<option>${i}</option>`).join("");
  $("nVocab").value = st.nVocab || 0;
  $("nWords").innerHTML = Array.from({ length: 11 }, (_, i) => `<option>${i}</option>`).join("");
  $("nComp").innerHTML = Array.from({ length: 11 }, (_, i) => `<option>${i}</option>`).join("");
  $("nWords").value = st.nWords; $("nComp").value = st.nComp;
  $("summary").value = st.summary ? "1" : "0";
  $("time").value = st.time; $("winRule").value = st.winRule;
}

function readSettingsForm() {
  return {
    units: [...document.querySelectorAll("#unitBoxes input:checked")].map((el) => +el.value),
    nVocab: +$("nVocab").value, nWords: +$("nWords").value, nComp: +$("nComp").value, summary: $("summary").value === "1",
    time: $("time").value, winRule: $("winRule").value
  };
}

function updateLobby(v) {
  $("lobbyPlayers").innerHTML = [0, 1].map((p) => v.players[p]
    ? `<span class="pill p${p}">${esc(v.players[p].name)}${you(p)}</span>`
    : `<span class="pill empty">waiting for opponent…</span>`).join("");
  const st = v.settings, c = countTasks(st), total = c.vocab + c.words + c.comp + c.summary;
  const unitsTxt = st.units.length === Object.keys(UNITS).length ? "All units" : st.units.length ? (st.units.length > 1 ? "Units " : "Unit ") + st.units.join(", ") : "No units";
  const desc = `${unitsTxt} · ${c.vocab ? c.vocab + " vocab, " : ""}${c.words} expression${c.words === 1 ? "" : "s"}, ${c.comp} question${c.comp === 1 ? "" : "s"}${c.summary ? ", 1 summary" : ""} = <b>${total} tasks</b> · ` +
    `time: ${st.time} · winner: ${st.winRule === "points" ? "most points" : "most correct tasks"}`;
  if (NET.host) {
    $("lobbyMsg").innerHTML = !v.players[1] ? "Share the code — you can start when your opponent joins."
      : !total ? "Pick at least one unit and one task." : desc;
    $("startBtn").disabled = !v.players[1] || !total;
  } else {
    $("settingsView").innerHTML = `<p style="margin:0">${desc}</p><p class="muted" style="margin:6px 0 0">Open the text of ${st.units.length === 1 ? "Unit " + st.units[0] : "these units"} so you can refer to it.</p>`;
    $("lobbyMsg").textContent = "Waiting for the room creator to start the match…";
  }
}

// ───────── final ─────────
function decide(v) {
  const [a, b] = v.stats;
  const order = v.settings.winRule === "points" ? ["points", "correct"] : ["correct", "points"];
  const label = { correct: "correct tasks", points: "points" };
  for (const k of order) {
    if (a[k] !== b[k]) {
      const w = a[k] > b[k] ? 0 : 1;
      const reason = k === order[0] ? `${label[k]}: ${a[k]} – ${b[k]}`
        : `tied on ${label[order[0]]} (${a[order[0]]} – ${b[order[0]]}), won on ${label[k]}: ${a[k]} – ${b[k]}`;
      return { w, reason };
    }
  }
  return { w: -1, reason: `same ${label[order[0]]} and same ${label[order[1]]}` };
}

// ───────── review (end of match, and past matches saved on this computer) ─────────
const HISTORY_KEY = "esp5-duel-history";
let currentReview = null;   // the match shown on the review screen

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch (e) { return []; }
}
function saveHistory(list) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 40))); } catch (e) { /* storage full: keep going */ }
}
function recordFrom(v) {
  return { id: v.matchId || String(Date.now()), date: v.startedAt || Date.now(), players: v.players, settings: v.settings,
           stats: v.stats, log: v.log, me: ME };
}
function saveMatch(rec) {
  const list = loadHistory().filter((r) => r.id !== rec.id);
  list.unshift(rec);
  saveHistory(list);
}

function fmtDate(t) {
  const d = new Date(t);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) + ", " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function reviewHtml(rec) {
  const name = (p) => (rec.players[p] ? rec.players[p].name : "…");
  return rec.log.map((L, i) => {
    const td = taskData(L.ref);
    const head = L.ref.t === "vocab" ? `Give the Vietnamese equivalent of: <b>${esc(td.q)}</b>`
      : L.ref.t === "word" ? `Explain the meaning of: <b>${esc(td.q)}</b> (${td.p === "title" ? "title" : "Para " + esc(td.p)})`
      : L.ref.t === "comp" ? `<b>${esc(td.q)}</b>` : `Summarise the article: <b>${esc(UNITS[L.ref.u].title)}</b>`;
    const cell = (p) => {
      const r = L.res[p];
      const verdict = L.blank[p] ? `<span class="bad">No answer</span>` : r.ok ? `<span class="ok">✓ Correct</span>` : `<span class="bad">✗ Not enough</span>`;
      const marks = td.keys.map((k, j) => `<div><span class="mk ${L.per[p][j] ? "y" : "n"}">${L.per[p][j] ? "✓" : "✗"}</span>${esc(k)}</div>`).join("");
      return `<div class="side p${p}"><h3 class="c${p}">${esc(name(p))}${p === rec.me ? " (you)" : ""}</h3>${answerHtml(L.answers[p])}
        <div style="margin-top:8px">${marks}</div>
        <div style="margin-top:6px"><b>${verdict} · +${r.pts}</b> <span class="muted">${esc(r.parts.join(", "))}${L.changed[p] ? " · marks changed by agreement" : ""}</span></div></div>`;
    };
    return `<div class="task"><div class="muted" style="font-size:.85rem">Task ${i + 1} · Unit ${L.ref.u} · ${esc(TASK_TYPES[L.ref.t].label)}</div>
      <div style="margin:2px 0 8px">${head}</div><div class="two">${cell(0)}${cell(1)}</div>
      <div style="margin-top:8px">${modelHtml(td)}</div></div>`;
  }).join("");
}

function statsTableHtml(rec) {
  const rows = [["Points", "points"], ["Correct tasks (at least half the key points)", "correct"], ["Not enough", "missed"], ["No answer", "blank"],
    ["“First to submit” bonuses", "speed"], ["Best streak", "best"], ["Marks changed by agreement", "changed"]];
  return rows.map(([lab, k]) => `<tr><td>${lab}</td><td class="num"><b>${rec.stats[0][k]}</b></td><td class="num"><b>${rec.stats[1][k]}</b></td></tr>`).join("");
}

// live = the match that just ended in this room; otherwise a past match opened from the home page
function showReview(rec, live) {
  currentReview = rec;
  showSection("final");
  window.scrollTo(0, 0);
  const name = (p) => (rec.players[p] ? rec.players[p].name : "…");
  const d = decide(rec);
  $("winner").innerHTML = d.w < 0 ? "🤝 It’s a draw!" : `🏆 <span class="c${d.w}">${esc(name(d.w))}</span> wins!`;
  $("winReason").textContent = d.reason.charAt(0).toUpperCase() + d.reason.slice(1);
  $("matchInfo").textContent = `${fmtDate(rec.date)} · ${rec.log.length} task${rec.log.length === 1 ? "" : "s"} · ${[...new Set(rec.log.map((L) => "Unit " + L.ref.u))].join(", ")}`;
  for (const p of [0, 1]) $("fName" + p).textContent = name(p) + (p === rec.me ? " (you)" : "");
  $("statsBody").innerHTML = statsTableHtml(rec);
  $("reviewBody").innerHTML = reviewHtml(rec);
  $("againBtn").hidden = !(live && NET.host);
  $("homeBtn").hidden = !live;
  $("backBtn").hidden = live;
  $("finalMsg").textContent = live ? (NET.host ? "" : "The room creator can start another match.") + " This review is saved on this computer under Past matches." : "";
}

function buildFinal(v) {
  const rec = recordFrom(v);
  saveMatch(rec);
  showReview(rec, true);
}

function renderHistory() {
  const list = loadHistory();
  $("historyCard").hidden = !list.length;
  $("historyList").innerHTML = list.map((r) => {
    const d = decide(r), name = (p) => (r.players[p] ? r.players[p].name : "…");
    const result = d.w < 0 ? "draw" : `${name(d.w)} won`;
    return `<div class="histrow"><div><b>${esc(name(0))}</b> vs <b>${esc(name(1))}</b> — ${esc(result)}
        <span class="muted">(${r.stats[0].correct}–${r.stats[1].correct} correct, ${r.stats[0].points}–${r.stats[1].points} pts)</span><br>
        <span class="muted" style="font-size:.85rem">${fmtDate(r.date)} · ${r.log.length} tasks · ${[...new Set(r.log.map((L) => "Unit " + L.ref.u))].join(", ")}</span></div>
      <div class="inline" style="flex:none"><button class="small" data-review="${esc(r.id)}">Review</button><button class="small" data-delete="${esc(r.id)}">Delete</button></div></div>`;
  }).join("");
}

function downloadReview() {
  const rec = currentReview;
  if (!rec) return;
  const name = (p) => (rec.players[p] ? rec.players[p].name : "Player");
  const d = decide(rec);
  const css = document.querySelector("style").textContent;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Review: ${esc(name(0))} vs ${esc(name(1))}</title><style>${css}</style></head><body><main>
<h1>ESP V Reading Duel — review</h1>
<p class="muted">${esc(fmtDate(rec.date))} · ${esc(name(0))} vs ${esc(name(1))} · ${d.w < 0 ? "Draw" : esc(name(d.w)) + " won"} (${esc(d.reason)})</p>
<div class="card"><table><thead><tr><th></th><th class="num c0">${esc(name(0))}</th><th class="num c1">${esc(name(1))}</th></tr></thead><tbody>${statsTableHtml(rec)}</tbody></table></div>
<div class="card review">${reviewHtml(rec)}</div></main></body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  const a = document.createElement("a");
  const safe = (s) => s.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  a.href = URL.createObjectURL(blob);
  a.download = `ESP5-duel-${new Date(rec.date).toISOString().slice(0, 10)}-${safe(name(0))}-vs-${safe(name(1))}.html`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ───────────────────────── WIRING ─────────────────────────
$("createBtn").onclick = createRoom;
$("joinBtn").onclick = () => joinRoom($("joinCode").value);
$("joinCode").addEventListener("keydown", (e) => { if (e.key === "Enter") joinRoom($("joinCode").value); });
$("submitBtn").onclick = submitAnswer;
$("ans").addEventListener("input", () => {
  const n = $("ans").value.trim().split(/\s+/).filter(Boolean).length;
  $("wc").textContent = n + (n === 1 ? " word" : " words");
});
$("ans").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submitAnswer(); } });
$("startBtn").onclick = () => act({ a: "start" });
$("againBtn").onclick = () => act({ a: "again" });
$("leaveBtn").onclick = () => { if (confirm("Leave this room?")) goHome(); };
$("homeBtn").onclick = () => { if (confirm("Leave this room?")) goHome(); };
$("bannerBtn").onclick = goHome;
$("backBtn").onclick = () => { currentReview = null; showSection("home"); };
$("printBtn").onclick = () => window.print();
$("downloadBtn").onclick = downloadReview;
$("historyList").addEventListener("click", (e) => {
  const id = e.target.dataset.review || e.target.dataset.delete;
  if (!id) return;
  if (e.target.dataset.review) { const rec = loadHistory().find((r) => r.id === id); if (rec) showReview(rec, false); }
  else if (confirm("Delete this saved match?")) { saveHistory(loadHistory().filter((r) => r.id !== id)); renderHistory(); }
});
$("copyBtn").onclick = () => { navigator.clipboard && navigator.clipboard.writeText($("roomLink").value); $("copyBtn").textContent = "Copied"; setTimeout(() => ($("copyBtn").textContent = "Copy"), 1500); };
$("allUnits").onclick = () => { document.querySelectorAll("#unitBoxes input").forEach((el) => (el.checked = true)); act({ a: "settings", settings: readSettingsForm() }); };
$("noUnits").onclick = () => { document.querySelectorAll("#unitBoxes input").forEach((el) => (el.checked = false)); act({ a: "settings", settings: readSettingsForm() }); };
$("settingsForm").addEventListener("change", () => act({ a: "settings", settings: readSettingsForm() }));
window.addEventListener("beforeunload", (e) => { if (G && G.phase !== "lobby" && G.phase !== "final") { e.preventDefault(); e.returnValue = ""; } });

$("myName").value = localStorage.getItem(NAME_KEY) || "";
const roomParam = new URLSearchParams(location.search).get("room");
if (roomParam) { $("joinCode").value = roomParam.toUpperCase().slice(0, 5); homeMsg("Type your name and press Join to enter room " + roomParam.toUpperCase() + "."); }
showSection("home");
