"use strict";
// =====================================================================
//  İngilizce Pratik — uygulama
// =====================================================================

// ---------- İçerik ----------
const WORDS = WORDS_RAW.trim().split("\n").map((l, i) => {
  const [w, m, e] = l.split("|"); return { w: w.trim(), m: (m || "").trim(), e: (e || "").trim(), i };
}).filter(x => x.w);
const PHRASES = PHRASES_RAW.trim().split("\n").map((l, i) => {
  const [c, p, m, e] = l.split("|"); return { c: c.trim(), w: p.trim(), m: (m || "").trim(), e: (e || "").trim(), i };
}).filter(x => x.w);

const DAY = 86400000, HOUR = 3600000;
// Aşama → bir sonraki tekrar kaç gün sonra (Duolingo'daki gibi giderek seyrekleşir)
const INTERVALS = [0, 1, 2, 4, 7, 14, 30, 60];
const MASTER_STAGE = 7; // bu aşamaya ulaşan kelime "öğrenildi" sayılır
const KEY = "ingilizce-pratik-v1";
const today = () => new Date().toLocaleDateString("sv");

function defaults() {
  return {
    words: {}, ph: {}, custom: [], reading: {}, listening: {},
    pod: {}, listenLog: {}, xp: {},
    settings: { newPerLesson: 5, dailyGoal: 30, rate: 0.85, voice: "", sound: true },
    daily: { date: "", newW: 0, newP: 0 },
    streak: { last: "", n: 0 }
  };
}
let S = defaults();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) { const o = JSON.parse(raw); S = Object.assign(defaults(), o); S.settings = Object.assign(defaults().settings, o.settings || {}); }
  else S.v = 2;
} catch (e) { S.v = 2; }

// ---------- Eski sürümden taşıma ----------
(function migrate() {
  if (S.v === 2) return;
  for (const k in S.words) { // {b,d,k} → {s,d,k}
    const st = S.words[k];
    if (st && st.b !== undefined) { st.s = st.k ? MASTER_STAGE : st.b; delete st.b; }
  }
  if (S.phrases && window.OLD_PHRASE_KEYS) {
    for (const i in S.phrases) if (S.phrases[i]) { const key = OLD_PHRASE_KEYS[i]; if (key) S.ph[key] = { s: 2, d: Date.now() + DAY, k: false }; }
  }
  delete S.phrases;
  if (S.settings.newPerDay) delete S.settings.newPerDay;
  S.v = 2; save();
})();

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function rollDay() { if (S.daily.date !== today()) { S.daily = { date: today(), newW: 0, newP: 0 }; save(); } }
rollDay();
function markActive() {
  const t = today(); if (S.streak.last === t) return;
  const y = new Date(Date.now() - DAY).toLocaleDateString("sv");
  S.streak.n = (S.streak.last === y) ? S.streak.n + 1 : 1; S.streak.last = t; save();
}
function addXP(n) { const t = today(); S.xp[t] = (S.xp[t] || 0) + n; }
function xpToday() { return S.xp[today()] || 0; }
function streakNow() { const y = new Date(Date.now() - DAY).toLocaleDateString("sv"); return (S.streak.last === today() || S.streak.last === y) ? S.streak.n : 0; }

// ---------- Yardımcılar ----------
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 1800); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }

// ---------- Ses efektleri ----------
let AC = null;
function beep(good) {
  if (!S.settings.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = good ? [660, 880] : [220, 180];
    notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = good ? "sine" : "square"; g.gain.value = good ? .12 : .05; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + i * .11; o.start(t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.stop(t + .2); });
  } catch (e) { }
}

// ---------- Seslendirme ----------
let VOICES = [];
function loadVoices() { if (!("speechSynthesis" in window)) return; VOICES = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); }; }
const ACCENTS = { "en-US": "🇺🇸 Amerikan", "en-GB": "🇬🇧 İngiliz", "en-AU": "🇦🇺 Avustralya", "en-IE": "🇮🇪 İrlanda", "en-IN": "🇮🇳 Hint", "en-ZA": "🇿🇦 Güney Afrika", "en-NZ": "🇳🇿 Yeni Zelanda", "en-CA": "🇨🇦 Kanada" };
const normLang = l => l.replace("_", "-");
const accentName = l => ACCENTS[normLang(l)] || l;
function pickVoice() {
  return VOICES.find(v => v.voiceURI === S.settings.voice)
    || VOICES.find(v => normLang(v.lang) === "en-US" && /natural|neural|premium|enhanced/i.test(v.name))
    || VOICES.find(v => normLang(v.lang) === "en-US") || VOICES[0] || null;
}
function secondVoice(v1) { if (!v1) return null; return VOICES.find(v => normLang(v.lang) === normLang(v1.lang) && v.voiceURI !== v1.voiceURI) || null; }
let _utt = null;
function speak(text, opts = {}) {
  if (!("speechSynthesis" in window)) { return; }
  const ss = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  const v = opts._noVoice ? null : (opts.voice || pickVoice());
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
  u.rate = opts.rate || S.settings.rate; if (opts.pitch) u.pitch = opts.pitch;
  if (opts.onend) u.onend = opts.onend;
  u.onerror = e => {
    const code = e && e.error || "";
    if (!opts._retry && code !== "interrupted" && code !== "canceled") { speak(text, Object.assign({}, opts, { _retry: true, _noVoice: true })); return; }
    if (opts.onend) opts.onend();
  };
  _utt = u;
  const go = () => { try { ss.resume(); } catch (e) { } ss.speak(u); };
  if (!opts.queue && (ss.speaking || ss.pending)) { ss.cancel(); setTimeout(go, 150); } else go();
}
function stopSpeak() { if ("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }

// ---------- Yönlendirme ----------
let cur = { tab: "home", view: null, arg: null };
function go(tab, view = null, arg = null) { stopSpeak(); cur = { tab, view, arg }; document.body.classList.remove("inlesson"); render(); window.scrollTo(0, 0); }
document.querySelectorAll("nav button").forEach(b => b.onclick = () => go(b.dataset.tab));
$("#backBtn").onclick = () => go(cur.back || cur.tab);
function setHead(title, back) {
  $("#ttl").textContent = title; $("#backBtn").style.display = back ? "" : "none";
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === cur.tab));
}
function render() {
  rollDay();
  ({ home: renderHome, words: renderWords, phrases: renderPhrases, reading: renderReading, listening: renderListening, settings: renderSettings, lesson: renderLesson })[cur.tab]();
}

// =====================================================================
//  Öğe havuzları (kelime ve kalıp aynı motoru kullanır)
// =====================================================================
function customWords() { return (S.custom || []).map((x, j) => ({ w: x.w, m: x.m, e: x.e || "", i: WORDS.length + j, custom: true })); }
function allWords() { return WORDS.concat(customWords()); }
const POOL = {
  w: { items: () => allWords(), st: () => S.words, newKey: "newW", name: "kelime" },
  p: { items: () => PHRASES, st: () => S.ph, newKey: "newP", name: "kalıp" }
};
function stats(kind) {
  const P = POOL[kind], st = P.st(), now = Date.now();
  let known = 0, learning = 0, due = 0;
  for (const x of P.items()) { const s = st[x.w]; if (!s) continue; if (s.k) known++; else { learning++; if (s.d <= now) due++; } }
  const total = P.items().length;
  return { known, learning, due, unseen: total - known - learning, total };
}
function nextNew(kind, n) {
  const P = POOL[kind], st = P.st();
  // Önce kendi eklediğin kelimeler, sonra sıklık sırası
  let items = P.items(); if (kind === "w") items = customWords().concat(WORDS);
  const out = []; for (const x of items) { if (!st[x.w]) { out.push(x); if (out.length >= n) break; } } return out;
}
function dueItems(kind, n) {
  const P = POOL[kind], st = P.st(), now = Date.now();
  return P.items().filter(x => { const s = st[x.w]; return s && !s.k && s.d <= now; }).sort((a, b) => st[a.w].d - st[b.w].d).slice(0, n);
}
function markKnown(kind, x) { const st = POOL[kind].st(); st[x.w] = Object.assign(st[x.w] || {}, { s: MASTER_STAGE, d: Date.now() + 365 * DAY, k: true }); save(); }
function unmarkKnown(kind, x) { const st = POOL[kind].st(); st[x.w] = { s: 1, d: Date.now(), k: false }; save(); }

// =====================================================================
//  DERS MOTORU (Duolingo tarzı)
// =====================================================================
let L = null; // aktif ders
function startLesson(kind, mode) {
  const P = POOL[kind];
  const nNew = mode === "review" ? 0 : S.settings.newPerLesson;
  let fresh = mode === "review" ? [] : nextNew(kind, nNew);
  let reviews = dueItems(kind, mode === "review" ? 12 : 8);
  let extra = false;
  if (!fresh.length && !reviews.length) { // her şey bitti: ekstra pratik
    const st = P.st();
    const learned = P.items().filter(x => st[x.w] && !st[x.w].k);
    const pool = learned.length >= 4 ? learned : P.items().filter(x => st[x.w]);
    if (pool.length < 4) { toast("Önce birkaç yeni " + P.name + " öğren."); return; }
    reviews = shuffle(pool).slice(0, 8); extra = true;
  }
  const q = [];
  const ex = (x, isNew, n) => makeExercise(kind, x, isNew, n);
  fresh.forEach(x => { q.push({ t: "intro", kind, x }); q.push(ex(x, true, 0)); });
  const later = [];
  fresh.forEach(x => later.push(ex(x, true, 1)));
  reviews.forEach(x => later.push(ex(x, false, 0)));
  shuffle(later).forEach(e => q.push(e));
  const lw = fresh.concat(reviews);
  if (lw.length >= 4) q.splice(Math.max(2, q.length - 2), 0, { t: "pairs", kind, items: shuffle(lw).slice(0, 5) });
  L = { kind, q, i: 0, items: lw, fresh: new Set(fresh.map(x => x.w)), wrong: new Set(), correct: 0, total: 0, xp: 0, extra, answered: false, startedAt: Date.now() };
  cur = { tab: "lesson" }; document.body.classList.add("inlesson"); renderLesson(); window.scrollTo(0, 0);
}
function distract(kind, x, field, n = 3) {
  const items = POOL[kind].items();
  const near = items.filter(y => y.w !== x.w && y[field] && y[field] !== x[field] && Math.abs(y.i - x.i) < 400);
  const pool = near.length >= n ? near : items.filter(y => y.w !== x.w && y[field] !== x[field]);
  const out = [], seen = new Set([x[field].toLowerCase()]);
  for (const y of shuffle(pool)) { const v = y[field].toLowerCase(); if (!seen.has(v)) { seen.add(v); out.push(y); if (out.length >= n) break; } }
  return out;
}
const cleanSent = s => (s || "").replace(/[—…]/g, " ").replace(/\s+/g, " ").trim();
function blankable(x) {
  if (!x.e) return false;
  const re = new RegExp("\\b" + x.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/…/g, "") + "\\b", "i");
  return /^[A-Za-z' -]+$/.test(x.w) && re.test(x.e);
}
function makeExercise(kind, x, isNew, n) {
  const st = POOL[kind].st()[x.w], s = st ? st.s : 0;
  let types;
  if (kind === "w") {
    if (isNew) types = n === 0 ? ["en2tr", "listen"] : ["tr2en", "listen", "blank"];
    else if (s <= 1) types = ["en2tr", "listen", "tr2en"];
    else if (s <= 3) types = ["tr2en", "blank", "listen", "type"];
    else types = ["type", "blank", "tr2en"];
    types = types.filter(t => t !== "blank" || blankable(x));
  } else {
    const nTok = cleanSent(x.e).split(/\s+/).length; const tileOK = x.e && nTok <= 11 && nTok >= 3;
    if (isNew) types = n === 0 ? ["tr2en"] : (tileOK ? ["build"] : ["en2tr", "listenp"]);
    else types = ["tr2en", "en2tr", "listenp"].concat(tileOK ? ["build", "build"] : []);
  }
  return { t: pick(types), kind, x };
}
function lessonProgress() { return Math.min(100, Math.round(L.i / L.q.length * 100)); }
function lessonTop() {
  return `<div class="ltop"><button class="x" id="quit" aria-label="Çık">✕</button><div class="bar"><i style="width:${lessonProgress()}%"></i></div><span class="tag gold">⚡ ${L.xp}</span></div>`;
}
function renderLesson() {
  if (!L) return go("home");
  if (L.i >= L.q.length) return finishLesson();
  const e = L.q[L.i]; L.answered = false;
  const x = e.x;
  let h = lessonTop();
  const opt = (list, field) => list.map(y => `<button class="opt" data-v="${esc(y[field])}">${esc(y[field])}</button>`).join("");
  switch (e.t) {
    case "intro":
      h += `<div class="card intro"><span class="newbadge">YENİ ${e.kind === "w" ? "KELİME" : "KALIP"}</span>
        <div class="big" style="margin-top:14px">${esc(x.w)}</div>
        <button class="spk big" id="say">🔊</button>
        <div class="m">${esc(x.m)}</div>
        ${x.e ? `<div class="ex">${esc(x.e)} <button class="spk" id="sayE" style="width:32px;height:32px;font-size:14px">🔊</button></div>` : ""}
      </div>`;
      break;
    case "en2tr": { const ds = distract(e.kind, x, "m"); e.ans = x.m;
      h += `<div class="prompt">Doğru anlamı seç</div><div class="row"><button class="spk" id="say">🔊</button><div class="big">${esc(x.w)}</div></div>${opt(shuffle([x, ...ds]), "m")}`; break; }
    case "tr2en": { const ds = distract(e.kind, x, "w"); e.ans = x.w;
      h += `<div class="prompt">İngilizcesi hangisi?</div><div class="big">${esc(x.m)}</div>${opt(shuffle([x, ...ds]), "w")}`; break; }
    case "listen": { const ds = distract(e.kind, x, "w"); e.ans = x.w;
      h += `<div class="prompt">Dinle ve duyduğunu seç</div><div class="center" style="margin:10px 0 16px"><button class="spk big" id="say">🔊</button> <button class="spk" id="slow" title="Yavaş">🐢</button></div>${opt(shuffle([x, ...ds]), "w")}`; break; }
    case "listenp": { const ds = distract(e.kind, x, "m"); e.ans = x.m;
      h += `<div class="prompt">Dinle: bu kalıp ne anlama geliyor?</div><div class="center" style="margin:10px 0 16px"><button class="spk big" id="say">🔊</button> <button class="spk" id="slow">🐢</button></div>${opt(shuffle([x, ...ds]), "m")}`; break; }
    case "blank": { const ds = distract(e.kind, x, "w").filter(y => /^[A-Za-z' -]+$/.test(y.w)); e.ans = x.w;
      const re = new RegExp("\\b" + x.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      const sent = esc(x.e.replace(re, "#####")).replace("#####", "<b style='border-bottom:3px solid var(--pri);padding:0 18px'>&nbsp;</b>");
      h += `<div class="prompt">Boşluğu doldur</div><div class="card" style="font-size:20px">${sent}</div><div class="mut sm" style="margin:-4px 0 6px">İpucu: ${esc(x.m)}</div>${opt(shuffle([x, ...ds]), "w")}`; break; }
    case "type": e.ans = x.w;
      h += `<div class="prompt">İngilizcesini yaz</div><div class="big">${esc(x.m)}</div>
        <input type="text" id="typed" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(x.w[0])}…" style="margin-top:12px">
        <div class="hint">İlk harf: <b>${esc(x.w[0])}</b> · ${x.w.length} harf</div>`; break;
    case "build": { e.ans = cleanSent(x.e); const toks = e.ans.split(/\s+/);
      e.toks = shuffle(toks.map((t, i) => ({ t, i }))); e.picked = [];
      h += `<div class="prompt">Dinle ve cümleyi kur</div><div class="row" style="margin-bottom:6px"><button class="spk big" id="say">🔊</button><button class="spk" id="slow">🐢</button><div class="mut sm" style="flex:1">Kalıp: <b>${esc(x.w)}</b><br>${esc(x.m)}</div></div>
        <div class="tiles" id="ans"></div><div class="tiles" id="bank" style="border:0">${e.toks.map((o, j) => `<button class="tile" data-j="${j}">${esc(o.t)}</button>`).join("")}</div>`; break; }
    case "pairs": { e.left = shuffle(e.items); e.right = shuffle(e.items); e.done = new Set(); e.sel = null; e.miss = 0;
      h += `<div class="prompt">Eşleştir</div><div class="pairs">${e.left.map((y, k) => `<button class="opt" data-side="l" data-w="${esc(y.w)}" style="grid-column:1;grid-row:${k + 1}">${esc(y.w)}</button>`).join("")}${e.right.map((y, k) => `<button class="opt" data-side="r" data-w="${esc(y.w)}" style="grid-column:2;grid-row:${k + 1}">${esc(y.m)}</button>`).join("")}</div>`; break; }
  }
  app.innerHTML = h + `<div class="feedback" id="fb"><div class="inner" id="fbIn"></div></div>`;
  $("#quit").onclick = () => { if (L.i === 0 || confirm("Dersten çıkmak istiyor musun? Bu dersteki ilerleme kaydedilmeyecek.")) { L = null; go("home"); } };
  const say = $("#say"); if (say) say.onclick = () => speak(e.t === "build" ? x.e : x.w);
  const slow = $("#slow"); if (slow) slow.onclick = () => speak(e.t === "build" ? x.e : x.w, { rate: 0.6 });
  const sayE = $("#sayE"); if (sayE) sayE.onclick = () => speak(x.e);
  const fbIn = $("#fbIn");

  if (e.t === "intro") {
    setTimeout(() => speak(x.w), 250);
    fbIn.innerHTML = `<div class="row"><button class="btn sec" id="knowIt" style="flex:1">Zaten biliyorum</button><button class="btn" id="cont" style="flex:1">Devam</button></div>`;
    $("#cont").onclick = () => { L.i++; renderLesson(); };
    $("#knowIt").onclick = () => {
      markKnown(e.kind, x); L.fresh.delete(x.w); L.items = L.items.filter(y => y.w !== x.w);
      L.q = L.q.filter((q, k) => k <= L.i || !(q.x && q.x.w === x.w));
      L.q.forEach(q => { if (q.t === "pairs") q.items = q.items.filter(y => y.w !== x.w); });
      L.q = L.q.filter(q => q.t !== "pairs" || q.items.length >= 3);
      toast("Bildiğin kelimelere eklendi ✓"); L.i++; renderLesson();
    };
    return;
  }
  if (["listen", "listenp", "build"].includes(e.t)) setTimeout(() => speak(e.t === "build" ? x.e : x.w), 300);
  if (e.t === "en2tr") setTimeout(() => speak(x.w), 250);

  if (e.t === "pairs") return bindPairs(e);
  if (e.t === "build") return bindBuild(e);
  if (e.t === "type") {
    fbIn.innerHTML = `<button class="btn block" id="check" disabled>Kontrol et</button>`;
    const inp = $("#typed"), chk = $("#check");
    inp.oninput = () => chk.disabled = !inp.value.trim();
    inp.onkeydown = ev => { if (ev.key === "Enter" && inp.value.trim()) chk.click(); };
    setTimeout(() => inp.focus(), 50);
    chk.onclick = () => {
      const a = norm(inp.value), b = norm(x.w);
      const ok = a === b || (b.length > 5 && lev(a, b) <= 1);
      answer(e, ok, a !== b && ok ? "Küçük bir yazım hatası var: " + x.w : null);
    };
    return;
  }
  // seçmeli
  fbIn.innerHTML = `<button class="btn block" id="check" disabled>Kontrol et</button>`;
  let sel = null;
  app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    if (L.answered) return;
    app.querySelectorAll(".opt").forEach(o => o.classList.remove("sel")); b.classList.add("sel"); sel = b.dataset.v; $("#check").disabled = false;
    if (e.t === "tr2en" || e.t === "listen" || e.t === "blank") speak(sel);
  });
  $("#check").onclick = () => {
    const ok = sel === e.ans;
    app.querySelectorAll(".opt").forEach(o => { o.disabled = true; if (o.dataset.v === e.ans) o.classList.add("right"); else if (o.dataset.v === sel) o.classList.add("wrong"); });
    answer(e, ok);
  };
}
function bindBuild(e) {
  const ans = $("#ans"), bank = $("#bank"), fbIn = $("#fbIn");
  fbIn.innerHTML = `<button class="btn block" id="check" disabled>Kontrol et</button>`;
  const draw = () => {
    ans.innerHTML = e.picked.map((j, k) => `<button class="tile" data-k="${k}">${esc(e.toks[j].t)}</button>`).join("");
    bank.querySelectorAll(".tile").forEach(b => b.classList.toggle("used", e.picked.includes(+b.dataset.j)));
    ans.querySelectorAll(".tile").forEach(b => b.onclick = () => { if (L.answered) return; e.picked.splice(+b.dataset.k, 1); draw(); });
    $("#check").disabled = !e.picked.length;
  };
  bank.querySelectorAll(".tile").forEach(b => b.onclick = () => { if (L.answered) return; const j = +b.dataset.j; if (!e.picked.includes(j)) { e.picked.push(j); draw(); } });
  $("#check").onclick = () => {
    const built = e.picked.map(j => e.toks[j].t).join(" ");
    answer(e, norm(built) === norm(e.ans));
  };
  draw();
}
function bindPairs(e) {
  const fbIn = $("#fbIn"); fbIn.innerHTML = `<div class="center mut sm">İngilizce kelimeyi ve Türkçe anlamını eşleştir</div>`;
  let selL = null, selR = null;
  const tryMatch = () => {
    if (!selL || !selR) return;
    const bl = app.querySelector(`.opt[data-side=l][data-w="${CSS.escape(selL)}"]`), br = app.querySelector(`.opt[data-side=r][data-w="${CSS.escape(selR)}"]`);
    if (selL === selR) { bl.classList.add("done"); br.classList.add("done"); bl.disabled = br.disabled = true; e.done.add(selL); beep(true); }
    else { e.miss++; bl.classList.add("wrong"); br.classList.add("wrong"); beep(false); setTimeout(() => { bl.classList.remove("wrong", "sel"); br.classList.remove("wrong", "sel"); }, 500); }
    app.querySelectorAll(".opt").forEach(o => o.classList.remove("sel")); selL = selR = null;
    if (e.done.size === e.items.length) { L.answered = true; L.total++; L.correct++; const g = Math.max(2, 10 - e.miss * 2); L.xp += g; showFeedback(true, e.miss ? `${e.miss} hata ile tamamladın.` : "Hepsi doğru!", true); }
  };
  app.querySelectorAll(".pairs .opt").forEach(b => b.onclick = () => {
    if (b.disabled) return;
    const side = b.dataset.side; app.querySelectorAll(`.opt[data-side=${side}]`).forEach(o => o.classList.remove("sel")); b.classList.add("sel");
    if (side === "l") { selL = b.dataset.w; speak(selL); } else selR = b.dataset.w; tryMatch();
  });
}
function answer(e, ok, note) {
  if (L.answered) return; L.answered = true; L.total++;
  const x = e.x;
  if (ok) { L.correct++; L.xp += 2; beep(true); }
  else {
    beep(false); L.wrong.add(x.w);
    // yanlış yapılanı dersin sonunda başka bir alıştırmayla tekrar sor
    const again = makeExercise(e.kind, x, false, 1); if (again.t === e.t && e.t !== "build") again.t = e.kind === "w" ? "en2tr" : "tr2en";
    L.q.push(again);
  }
  let msg = "";
  if (!ok) {
    if (e.t === "build") msg = `<div>${esc(x.e)}</div>`;
    else msg = `<div>Doğru cevap: <b>${esc(e.ans)}</b></div>`;
  } else if (note) msg = esc(note);
  const extra = `<div class="sm mut" style="margin-top:4px">${esc(x.w)} = ${esc(x.m)}</div>`;
  showFeedback(ok, msg + (e.t !== "en2tr" || !ok ? extra : ""));
  speak(e.t === "build" ? x.e : x.w);
}
function showFeedback(ok, html, skipSay) {
  const fb = $("#fb"); fb.className = "feedback " + (ok ? "good" : "badf");
  $("#fbIn").innerHTML = `<div class="fh">${ok ? pick(["Harika!", "Doğru!", "Süper!", "Mükemmel!", "Aynen öyle!"]) : "Yanlış"}</div><div>${html || ""}</div><button class="btn block ${ok ? "ok" : "bad"}" id="next" style="margin-top:12px">Devam</button>`;
  $("#next").onclick = () => { L.i++; renderLesson(); window.scrollTo(0, 0); };
}
function finishLesson() {
  const P = POOL[L.kind], st = P.st(), now = Date.now();
  let newLearned = 0;
  if (!L.extra) {
    for (const x of L.items) {
      const s = st[x.w], wrong = L.wrong.has(x.w), isNew = L.fresh.has(x.w);
      if (s && s.k) continue;
      if (isNew) {
        st[x.w] = wrong ? { s: 0, d: now + 4 * HOUR, k: false } : { s: 1, d: now + INTERVALS[1] * DAY - 2 * HOUR, k: false };
        S.daily[P.newKey]++; newLearned++;
      } else {
        let ns = wrong ? Math.max(1, (s.s || 1) - 2) : (s.s || 0) + 1;
        const k = ns >= MASTER_STAGE;
        st[x.w] = { s: ns, d: k ? now + 365 * DAY : now + (wrong ? DAY : INTERVALS[ns] * DAY) - 2 * HOUR, k };
      }
    }
  }
  const acc = L.total ? Math.round(L.correct / L.total * 100) : 100;
  L.xp += 5 + (acc === 100 ? 5 : 0);
  addXP(L.xp); markActive(); save();
  const goal = S.settings.dailyGoal, xp = xpToday();
  const mins = Math.max(1, Math.round((Date.now() - L.startedAt) / 60000));
  app.innerHTML = `<div class="card center" style="padding:30px 16px">
    <div style="font-size:56px">${acc === 100 ? "🏆" : acc >= 80 ? "🎉" : "💪"}</div>
    <h2>${L.extra ? "Ekstra pratik bitti!" : "Ders tamamlandı!"}</h2>
    <div class="grid" style="margin:16px 0">
      <div class="stat"><b style="color:var(--gold)">+${L.xp}</b><span>XP</span></div>
      <div class="stat"><b style="color:var(--ok)">%${acc}</b><span>Doğruluk</span></div>
      <div class="stat"><b>${newLearned}</b><span>Yeni ${P.name}</span></div>
      <div class="stat"><b>🔥 ${streakNow()}</b><span>Gün seri</span></div>
    </div>
    <div class="sm mut" style="margin-bottom:6px">Günlük hedef: ${Math.min(xp, goal)} / ${goal} XP</div>
    <div class="bar" style="margin-bottom:16px"><i style="width:${Math.min(100, xp / goal * 100)}%;background:var(--gold)"></i></div>
    ${L.wrong.size ? `<div class="sm mut" style="margin-bottom:12px">Hata yaptığın ${L.wrong.size} ${P.name} daha sık karşına çıkacak.</div>` : ""}
    <button class="btn block" id="again">Bir ders daha</button>
    <button class="btn sec block" style="margin-top:8px" id="home">Bitir</button></div>`;
  const kind = L.kind; L = null;
  $("#again").onclick = () => startLesson(kind);
  $("#home").onclick = () => go(kind === "w" ? "words" : "phrases");
}

// =====================================================================
//  Ana sayfa
// =====================================================================
function ringSVG(p, color) {
  const r = 32, c = 2 * Math.PI * r;
  return `<svg width="74" height="74"><circle cx="37" cy="37" r="${r}" stroke="var(--line)" stroke-width="7" fill="none"/><circle cx="37" cy="37" r="${r}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, p))}"/></svg>`;
}
function weekListenMinutes() { let m = 0; for (let k = 0; k < 7; k++) { const d = new Date(Date.now() - k * DAY).toLocaleDateString("sv"); m += S.listenLog[d] || 0; } return m; }
function renderHome() {
  setHead("İngilizce Pratik");
  const w = stats("w"), p = stats("p"), xp = xpToday(), goal = S.settings.dailyGoal;
  app.innerHTML = `
   <div class="card"><div class="row" style="flex-wrap:nowrap">
     <div class="ring">${ringSVG(xp / goal, "var(--gold)")}<b>${Math.min(xp, goal)}/${goal}</b></div>
     <div style="flex:1"><h3>${xp >= goal ? "Günlük hedef tamam! 🎉" : "Günlük hedef"}</h3><div class="sm mut">Bugün ${xp} XP topladın.</div></div>
     <div class="center"><b style="font-size:24px">🔥 ${streakNow()}</b><div class="mut sm">gün seri</div></div>
   </div></div>
   <div class="card">
     <div class="row"><div style="flex:1"><h3>🧠 Kelime dersi</h3><div class="sm mut">${w.due ? `${w.due} kelime tekrar zamanı geldi · ` : ""}${S.settings.newPerLesson} yeni kelime</div></div></div>
     <button class="btn block" style="margin-top:10px" id="lw">Derse başla</button>
   </div>
   <div class="card">
     <div class="row"><div style="flex:1"><h3>💬 Kalıp dersi</h3><div class="sm mut">${p.due ? `${p.due} kalıp tekrar bekliyor · ` : ""}${p.known + p.learning}/${p.total} kalıp başlandı</div></div></div>
     <button class="btn sec block" style="margin-top:10px" id="lp">Derse başla</button>
   </div>
   <div class="grid">
     <div class="stat"><b>${w.known}</b><span>Bildiğim kelime</span></div>
     <div class="stat"><b>${w.learning}</b><span>Öğrenilen kelime</span></div>
     <div class="stat"><b>${p.known + p.learning}</b><span>Çalışılan kalıp</span></div>
     <div class="stat"><b>${weekListenMinutes()} dk</b><span>Bu hafta dinleme</span></div>
   </div>
   <div class="card"><h3>🚗 Yolda</h3><div class="sm">Dinleme › Gerçek podcastler bölümünden seviyene uygun bir bölüm seç. Dinledikten sonra dakikanı kaydet, duyduğun yeni kelimeleri ekle. Eklediğin kelimeler bir sonraki kelime dersinde karşına çıkar.</div>
   <button class="btn sec block" style="margin-top:10px" id="gl">🎧 Podcastlere git</button></div>
   <button class="btn sec block" id="setB">⚙️ Ayarlar ve yedekleme</button>`;
  $("#lw").onclick = () => startLesson("w");
  $("#lp").onclick = () => startLesson("p");
  $("#gl").onclick = () => go("listening");
  $("#setB").onclick = () => { go("settings"); };
}

// =====================================================================
//  Kelime sekmesi
// =====================================================================
function renderWords() {
  if (cur.view === "known") return renderItemList("w", "known");
  if (cur.view === "all") return renderItemList("w", "all");
  if (cur.view === "scan") return renderScan();
  if (cur.view === "add") return renderAddWord();
  setHead("Kelime");
  const s = stats("w"), pct = s.known / s.total * 100, lpct = s.learning / s.total * 100;
  app.innerHTML = `
   <div class="card">
     <h3>${s.total} kelime (en sık kullanılanlar)</h3>
     <div class="bar" style="margin:10px 0;display:flex"><i style="width:${pct}%"></i><i style="width:${lpct}%;background:var(--gold);border-radius:0"></i></div>
     <div class="sm"><span style="color:var(--ok)">■</span> ${s.known} biliyorum · <span style="color:var(--gold)">■</span> ${s.learning} öğreniliyor · ${s.unseen} yeni</div>
   </div>
   <div class="card">
     <h3>Ders</h3>
     <div class="sm mut">Her derste ${S.settings.newPerLesson} yeni kelime + tekrar zamanı gelen kelimeler. Doğru bildikçe kelimeler 1, 2, 4, 7, 14, 30 ve 60 gün arayla tekrar gelir. 7. tekrardan sonra "öğrenildi" sayılır.</div>
     <button class="btn block" style="margin-top:12px" id="ls">Derse başla</button>
     <button class="btn sec block" style="margin-top:8px" id="rv" ${s.due ? "" : "disabled"}>Sadece tekrar (${s.due})</button>
   </div>
   <div class="list card">
     <div class="item" id="sc"><span>⚡</span><div class="t"><b>Bildiklerimi hızlıca işaretle</b><div class="sm mut">Temel kelimeleri atlamak için</div></div><span class="mut">›</span></div>
     <div class="item" id="kn"><span>✅</span><div class="t"><b>Bildiğim kelimeler</b><div class="sm mut">${s.known} kelime</div></div><span class="mut">›</span></div>
     <div class="item" id="al"><span>📚</span><div class="t"><b>Tüm kelimeler</b><div class="sm mut">Ara, dinle, durumunu gör</div></div><span class="mut">›</span></div>
     <div class="item" id="ad"><span>➕</span><div class="t"><b>Kendi kelimeni ekle</b><div class="sm mut">${(S.custom || []).length} eklenen kelime · podcastte duyduklarını ekle</div></div><span class="mut">›</span></div>
   </div>`;
  $("#ls").onclick = () => startLesson("w");
  $("#rv").onclick = () => startLesson("w", "review");
  $("#sc").onclick = () => go("words", "scan");
  $("#kn").onclick = () => go("words", "known");
  $("#al").onclick = () => go("words", "all");
  $("#ad").onclick = () => go("words", "add");
}
function renderScan() {
  setHead("Bildiklerimi işaretle", true);
  const batch = nextNew("w", 24).filter(x => !x.custom);
  if (!batch.length) { app.innerHTML = `<div class="card center">Tüm kelimeleri gördün 🎉</div>`; return; }
  const chosen = new Set();
  app.innerHTML = `<div class="card sm">Aşağıdaki kelimelerden <b>anlamını kesin bildiklerine</b> dokun. Bunlar derslerde karşına çıkmaz. Emin olmadıklarını işaretleme.</div>
   <div class="card" id="chips">${batch.map(x => `<button class="chip" data-w="${esc(x.w)}" title="${esc(x.m)}">${esc(x.w)}</button>`).join("")}</div>
   <div class="row"><button class="btn sec" id="all" style="flex:1">Hepsini seç</button><button class="btn" id="ok" style="flex:2">Kaydet ve devam</button></div>`;
  app.querySelectorAll(".chip").forEach(c => c.onclick = () => { const w = c.dataset.w; if (chosen.has(w)) { chosen.delete(w); c.classList.remove("on"); } else { chosen.add(w); c.classList.add("on"); speak(w); } });
  $("#all").onclick = () => app.querySelectorAll(".chip").forEach(c => { chosen.add(c.dataset.w); c.classList.add("on"); });
  $("#ok").onclick = () => {
    batch.forEach(x => { if (chosen.has(x.w)) markKnown("w", x); });
    toast(`${chosen.size} kelime bildiklerine eklendi`);
    if (!chosen.size) { go("words"); return; }
    renderScan(); window.scrollTo(0, 0);
  };
}
function renderAddWord() {
  setHead("Kelime ekle", true);
  app.innerHTML = `<div class="card">
    <label class="set">İngilizce kelime / ifade</label><input type="text" id="aw" autocapitalize="off" placeholder="ör. rapport">
    <label class="set">Türkçe anlamı</label><input type="text" id="am" placeholder="ör. uyum, yakınlık">
    <label class="set">Örnek cümle (isteğe bağlı)</label><input type="text" id="ae" placeholder="ör. Building rapport with clients is important.">
    <button class="btn block" style="margin-top:14px" id="save">Ekle</button></div>
    <div class="card"><h3>Eklediğin kelimeler</h3><div class="list" id="cl"></div></div>`;
  const draw = () => {
    const c = S.custom || [];
    $("#cl").innerHTML = c.length ? c.map((x, j) => `<div class="item" style="cursor:default"><div class="t"><b>${esc(x.w)}</b> — ${esc(x.m)}${x.e ? `<div class="sm mut">${esc(x.e)}</div>` : ""}</div><button class="btn ghost" data-d="${j}">Sil</button></div>`).join("") : `<div class="mut sm">Henüz kelime eklemedin.</div>`;
    $("#cl").querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const x = S.custom[+b.dataset.d]; delete S.words[x.w]; S.custom.splice(+b.dataset.d, 1); save(); draw(); });
  };
  $("#save").onclick = () => {
    const w = $("#aw").value.trim(), m = $("#am").value.trim(), e = $("#ae").value.trim();
    if (!w || !m) { toast("Kelimeyi ve anlamını yaz"); return; }
    if (allWords().some(x => x.w.toLowerCase() === w.toLowerCase())) { toast("Bu kelime zaten listede"); return; }
    S.custom = S.custom || []; S.custom.push({ w, m, e }); save();
    $("#aw").value = $("#am").value = $("#ae").value = ""; toast("Eklendi. Bir sonraki derste karşına çıkacak."); draw();
  };
  draw();
}
function statusOf(kind, x) {
  const st = POOL[kind].st()[x.w]; if (!st) return ["Yeni", ""]; if (st.k) return ["Biliyorum", "ok"];
  const days = Math.ceil((st.d - Date.now()) / DAY); return [days > 0 ? `${days} gün sonra` : "Tekrar zamanı", "gold"];
}
function renderItemList(kind, which) {
  cur.back = kind === "w" ? "words" : "phrases";
  setHead(which === "known" ? (kind === "w" ? "Bildiğim kelimeler" : "Bildiğim kalıplar") : (kind === "w" ? "Tüm kelimeler" : "Tüm kalıplar"), true);
  const items = POOL[kind].items(), st = POOL[kind].st();
  const list = which === "known" ? items.filter(x => st[x.w] && st[x.w].k) : items;
  app.innerHTML = `<div class="card"><b style="font-size:22px">${list.length}</b> <span class="mut">${which === "known" ? "biliyorsun" : POOL[kind].name}</span>
    <input type="search" id="q" placeholder="Ara (İngilizce ya da Türkçe)…" style="margin-top:10px"></div><div class="card list" id="ls"></div><div id="more"></div>`;
  let limit = 100;
  const draw = () => {
    const q = $("#q").value.trim().toLowerCase();
    const f = list.filter(x => !q || x.w.toLowerCase().includes(q) || x.m.toLowerCase().includes(q));
    $("#ls").innerHTML = f.length ? f.slice(0, limit).map(x => { const [s, c] = statusOf(kind, x); return `<div class="item" style="cursor:default"><button class="spk" data-sp="${esc(x.w)}" style="width:34px;height:34px;font-size:15px">🔊</button><div class="t"><b>${esc(x.w)}</b> <span class="mut">— ${esc(x.m)}</span><div class="sm mut">${esc(x.e)}</div></div>${which === "known" ? `<button class="btn ghost sm" data-un="${esc(x.w)}">Geri al</button>` : (st[x.w] && st[x.w].k ? `<span class="tag ok">✓</span>` : `<button class="btn ghost sm" data-mk="${esc(x.w)}" title="Biliyorum olarak işaretle">${s === "Yeni" ? "✓ Biliyorum" : `<span class="tag ${c}">${s}</span>`}</button>`)}</div>`; }).join("")
      : `<div class="mut center">${which === "known" ? "Henüz bu listede bir şey yok." : "Sonuç yok."}</div>`;
    $("#more").innerHTML = f.length > limit ? `<button class="btn sec block" id="mo">Daha fazla göster (${f.length - limit})</button>` : "";
    if ($("#mo")) $("#mo").onclick = () => { limit += 200; draw(); };
    const byW = w => list.find(x => x.w === w);
    $("#ls").querySelectorAll("[data-sp]").forEach(b => b.onclick = () => speak(b.dataset.sp));
    $("#ls").querySelectorAll("[data-un]").forEach(b => b.onclick = () => { unmarkKnown(kind, byW(b.dataset.un)); toast("Tekrar listesine alındı"); renderItemList(kind, which); });
    $("#ls").querySelectorAll("[data-mk]").forEach(b => b.onclick = () => { markKnown(kind, byW(b.dataset.mk)); toast("Bildiklerine eklendi ✓"); draw(); });
  };
  $("#q").oninput = () => { limit = 100; draw(); }; draw();
}

// =====================================================================
//  Kalıplar sekmesi
// =====================================================================
function renderPhrases() {
  if (cur.view === "known") return renderItemList("p", "known");
  if (cur.view === "all") return renderItemList("p", "all");
  if (cur.view === "cat") return renderPhraseCat(cur.arg);
  setHead("Kalıplar");
  const s = stats("p");
  const cats = [...new Set(PHRASES.map(p => p.c))];
  app.innerHTML = `
   <div class="card"><h3>${s.total} kalıp</h3>
     <div class="bar" style="margin:10px 0;display:flex"><i style="width:${s.known / s.total * 100}%"></i><i style="width:${s.learning / s.total * 100}%;background:var(--gold);border-radius:0"></i></div>
     <div class="sm"><span style="color:var(--ok)">■</span> ${s.known} biliyorum · <span style="color:var(--gold)">■</span> ${s.learning} öğreniliyor · ${s.unseen} yeni</div>
     <button class="btn block" style="margin-top:12px" id="lp">Derse başla</button>
     <button class="btn sec block" style="margin-top:8px" id="rv" ${s.due ? "" : "disabled"}>Sadece tekrar (${s.due})</button>
     <div class="sm mut" style="margin-top:8px">Derste kalıbı dinler, anlamını seçer ve kelime kartlarıyla cümle kurarsın.</div>
   </div>
   <div class="card list">${cats.map(c => { const items = PHRASES.filter(p => p.c === c); const done = items.filter(p => S.ph[p.w]).length; return `<div class="item" data-c="${esc(c)}"><div class="t"><b>${esc(c)}</b><div class="sm mut">${done}/${items.length} çalışıldı</div></div><span class="mut">›</span></div>`; }).join("")}</div>
   <div class="list card"><div class="item" id="kn"><span>✅</span><div class="t"><b>Bildiğim kalıplar</b><div class="sm mut">${s.known} kalıp</div></div><span class="mut">›</span></div>
   <div class="item" id="al"><span>🔎</span><div class="t"><b>Tüm kalıplarda ara</b></div><span class="mut">›</span></div></div>`;
  $("#lp").onclick = () => startLesson("p");
  $("#rv").onclick = () => startLesson("p", "review");
  $("#kn").onclick = () => go("phrases", "known");
  $("#al").onclick = () => go("phrases", "all");
  app.querySelectorAll("[data-c]").forEach(it => it.onclick = () => go("phrases", "cat", it.dataset.c));
}
function renderPhraseCat(c) {
  setHead(c, true);
  const items = PHRASES.filter(p => p.c === c);
  app.innerHTML = `<div class="card list">${items.map(p => { const [s, cl] = statusOf("p", p); return `<div class="item" style="cursor:default"><button class="spk" data-sp="${p.i}" style="width:34px;height:34px;font-size:15px">🔊</button><div class="t"><b>${esc(p.w)}</b> <span class="tag ${cl}" style="font-size:11px">${s}</span><div class="sm">${esc(p.m)}</div><div class="sm mut"><i>${esc(p.e)}</i></div></div></div>`; }).join("")}</div>`;
  app.querySelectorAll("[data-sp]").forEach(b => b.onclick = () => speak(PHRASES[+b.dataset.sp].e));
}

// =====================================================================
//  Quiz yardımcıları (okuma / pratik diyalog)
// =====================================================================
function quizHTML(qs, prefix) {
  return qs.map((q, qi) => `<div class="q">${qi + 1}. ${esc(q[0])}</div>${q[1].map((o, oi) => `<button class="opt" data-q="${qi}" data-o="${oi}">${esc(o)}</button>`).join("")}`).join("") + `<div id="${prefix}res" class="center" style="margin-top:12px"></div>`;
}
function bindQuiz(qs, prefix, onDone) {
  const ans = {};
  app.querySelectorAll(".opt[data-q]").forEach(b => b.onclick = () => {
    const qi = +b.dataset.q, oi = +b.dataset.o; if (ans[qi] !== undefined) return; ans[qi] = oi;
    const ok = oi === qs[qi][2]; beep(ok);
    app.querySelectorAll(`.opt[data-q="${qi}"]`).forEach(x => { const o = +x.dataset.o; if (o === qs[qi][2]) x.classList.add("right"); else if (o === oi) x.classList.add("wrong"); });
    if (Object.keys(ans).length === qs.length) { const sc = qs.filter((q, i) => ans[i] === q[2]).length; $("#" + prefix + "res").innerHTML = `<h2>${sc} / ${qs.length} doğru ${sc === qs.length ? "🎉" : ""}</h2>`; addXP(sc * 2); markActive(); save(); onDone(sc); }
  });
}

// =====================================================================
//  Okuma
// =====================================================================
function renderReading() {
  if (cur.view === "read") return renderReadOne();
  setHead("Okuma");
  app.innerHTML = `<div class="card list">${READINGS.map(r => { const sc = S.reading[r.id]; return `<div class="item" data-id="${r.id}"><span class="tag">${r.level}</span><div class="t"><b>${esc(r.title)}</b>${sc !== undefined ? `<div class="sm mut">Son sonuç: ${sc}/${r.questions.length}</div>` : ""}</div><span class="mut">›</span></div>` }).join("")}</div>
  <div class="card sm mut">İpucu: Önce metni bir kez sesli dinle, sonra oku. Bilmediğin kelimeleri "Kendi kelimeni ekle" ile kelime derslerine ekleyebilirsin.</div>`;
  app.querySelectorAll(".item").forEach(it => it.onclick = () => go("reading", "read", it.dataset.id));
}
function renderReadOne() {
  const r = READINGS.find(x => x.id === cur.arg); setHead(r.title, true);
  app.innerHTML = `
   <div class="card"><div class="row" style="margin-bottom:8px"><span class="tag">${r.level}</span><span style="flex:1"></span><button class="btn sec" id="pl">🔊 Dinle</button><button class="btn ghost" id="stp">■</button></div>
   <div class="text">${esc(r.text)}</div></div>
   <div class="card"><h3>Önemli kelimeler</h3>${r.glossary.map(g => `<span class="chip" style="cursor:default"><b>${esc(g[0])}</b> = ${esc(g[1])}</span>`).join("")}</div>
   <div class="card"><h3>Sorular</h3>${quizHTML(r.questions, "r")}</div>`;
  $("#pl").onclick = () => speak(r.text.replace(/\n+/g, " "));
  $("#stp").onclick = stopSpeak;
  bindQuiz(r.questions, "r", sc => { S.reading[r.id] = sc; save(); });
}

// =====================================================================
//  Dinleme
// =====================================================================
function voiceSelectHTML() {
  if (!VOICES.length) return `<div class="sm mut">Ses listesi bulunamadı. iPhone'da Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler bölümünden İngilizce ses indirebilirsin.</div>`;
  const cv = pickVoice(), groups = {};
  VOICES.forEach(v => { (groups[normLang(v.lang)] = groups[normLang(v.lang)] || []).push(v); });
  return `<label class="set">Aksan / ses</label><select id="vs">${Object.keys(groups).sort().map(l => `<optgroup label="${esc(accentName(l))}">${groups[l].map(v => `<option value="${esc(v.voiceURI)}" ${cv && v.voiceURI === cv.voiceURI ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</optgroup>`).join("")}</select>`;
}
function rateHTML() {
  const rates = [[0.7, "Yavaş"], [0.85, "Orta"], [1, "Normal"]];
  return `<label class="set">Hız</label><div class="seg" id="rt">${rates.map(([v, n]) => `<button data-r="${v}" class="${Math.abs(S.settings.rate - v) < 0.01 ? "on" : ""}">${n}</button>`).join("")}</div>`;
}
function bindVoiceControls(rerender) {
  const vs = $("#vs"); if (vs) vs.onchange = () => { S.settings.voice = vs.value; save(); speak("Hello! This is how I sound."); };
  const rt = $("#rt"); if (rt) rt.querySelectorAll("button").forEach(b => b.onclick = () => { S.settings.rate = +b.dataset.r; save(); rerender(); });
}
function renderListening() {
  if (cur.view === "pod") return renderPodcast(cur.arg);
  if (cur.view === "listen") return renderListenOne();
  setHead("Dinleme");
  const seg = cur.arg === "tts" ? "tts" : "pod";
  let h = `<div class="seg" id="lseg"><button data-s="pod" class="${seg === "pod" ? "on" : ""}">🎙 Gerçek podcastler</button><button data-s="tts" class="${seg === "tts" ? "on" : ""}">🤖 Pratik diyaloglar</button></div>`;
  if (seg === "pod") {
    const levels = [...new Set(PODCASTS.map(p => p.level))];
    h += `<div class="card sm">Bu bölümler <b>gerçek insan sesiyle</b> kaydedilmiş BBC, VOA ve diğer kaynaklardan. Seviyen A2, bu yüzden <b>A2</b> ve <b>A2–B1</b> ile başla. Rahat anlamaya başlayınca bir üst seviyeye geç.<div class="mut" style="margin-top:6px">Bu hafta: <b>${weekListenMinutes()} dk</b> dinledin.</div></div>`;
    levels.forEach(lv => {
      h += `<h3 style="margin:16px 4px 8px">${lv === "Karışık" ? "Karışık" : "Seviye " + lv}</h3><div class="card list">`;
      PODCASTS.filter(p => p.level === lv).forEach(p => {
        const n = (S.pod[p.id] || {}).n || 0;
        h += `<div class="item" data-p="${p.id}"><div class="t"><b>${esc(p.title)}</b><div class="sm mut">${esc(p.source)} · ${p.accent} · ${p.len}${n ? ` · ✓ ${n} bölüm` : ""}</div></div>${p.yt ? `<span class="tag">▶ Video</span>` : `<span class="tag">🎧</span>`}<span class="mut">›</span></div>`;
      });
      h += `</div>`;
    });
  } else {
    const accents = [...new Set(VOICES.map(v => normLang(v.lang)))];
    h += `<div class="card sm">Bu diyaloglar cihazının yapay sesiyle okunur. Gerçek insan sesi kadar doğal değildir, ama cümle cümle tekrar ve shadowing için kullanışlıdır. <b>İpucu:</b> Bilgisayarda Microsoft Edge kullanırsan "Natural" seslerini seçebilirsin, bunlar çok daha doğal duyulur.</div>
     <div class="card">${voiceSelectHTML()}${rateHTML()}${accents.length > 1 ? `<div class="sm mut">Cihazında ${accents.length} aksan var: ${accents.map(accentName).join(", ")}.</div>` : ""}</div>
     <div class="card list">${LISTENINGS.map(l => { const sc = S.listening[l.id]; return `<div class="item" data-id="${l.id}"><span class="tag">${l.level}</span><div class="t"><b>${esc(l.title)}</b>${sc !== undefined ? `<div class="sm mut">Son sonuç: ${sc}/${l.questions.length}</div>` : ""}</div><span class="mut">›</span></div>` }).join("")}</div>`;
  }
  app.innerHTML = h;
  app.querySelectorAll("#lseg button").forEach(b => b.onclick = () => { cur.arg = b.dataset.s; renderListening(); });
  app.querySelectorAll("[data-p]").forEach(it => it.onclick = () => go("listening", "pod", it.dataset.p));
  app.querySelectorAll("[data-id]").forEach(it => it.onclick = () => go("listening", "listen", it.dataset.id));
  bindVoiceControls(renderListening);
}
function renderPodcast(id) {
  const p = PODCASTS.find(x => x.id === id); setHead(p.title, true);
  const ps = S.pod[id] || { n: 0 };
  app.innerHTML = `
   <div class="card"><div class="row" style="margin-bottom:6px"><span class="tag">${p.level}</span><span class="sm mut">${esc(p.source)} · ${p.accent} · ${p.len}</span></div>
   <div class="sm">${esc(p.desc)}</div></div>
   ${p.yt ? `<div class="card" style="padding:10px"><iframe class="yt" src="https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(p.yt)}&playsinline=1&rel=0&cc_load_policy=1&hl=tr" title="${esc(p.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
     <div class="sm mut" style="margin-top:8px">Oynatma listesindeki bölümler arasında sağ üstteki liste simgesiyle geçebilirsin. Altyazıyı (CC) ilk dinlemede kapalı, ikincide açık dene.</div>
     <a class="btn sec block center" style="margin-top:8px;display:block;text-decoration:none" href="https://www.youtube.com/playlist?list=${encodeURIComponent(p.yt)}" target="_blank" rel="noopener">YouTube'da aç</a></div>` : ""}
   ${p.links.length ? `<div class="card"><h3>Podcast olarak dinle</h3><div class="sm mut" style="margin-bottom:8px">Arabada ekran kapalıyken dinlemek için podcast uygulamasını kullan.</div>${p.links.map(([n, u]) => `<a class="btn sec block center" style="margin-top:8px;display:block;text-decoration:none" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}</div>` : ""}
   <div class="card"><h3>Dinledim ✓</h3><div class="sm mut">Bir bölümü bitirince kaydet. Bu podcastten ${ps.n} bölüm dinledin.</div>
     <div class="seg" id="mins" style="margin-top:10px">${[5, 10, 20, 30, 60].map(m => `<button data-m="${m}">${m} dk</button>`).join("")}</div></div>
   <div class="card"><h3>Duyduğum yeni kelime</h3>
     <div class="row" style="flex-wrap:nowrap"><input type="text" id="nw" placeholder="İngilizce" autocapitalize="off"><input type="text" id="nm" placeholder="Türkçe"></div>
     <button class="btn sec block" style="margin-top:8px" id="addw">Kelime derslerine ekle</button></div>
   <div class="card sm"><b>Nasıl dinlemeli?</b><br>1) Önce sadece dinle, ana fikri yakala.<br>2) Tekrar dinle, anlamadığın yerde geri sar.<br>3) Varsa metni oku (BBC/VOA sitelerinde var).<br>4) Son kez dinle ve bazı cümleleri sesli tekrarla.</div>`;
  app.querySelectorAll("#mins button").forEach(b => b.onclick = () => {
    const m = +b.dataset.m, t = today();
    S.listenLog[t] = (S.listenLog[t] || 0) + m; S.pod[id] = { n: (ps.n || 0) + 1, last: t };
    addXP(Math.min(30, m)); markActive(); save(); toast(`${m} dakika kaydedildi · +${Math.min(30, m)} XP`); renderPodcast(id);
  });
  $("#addw").onclick = () => {
    const w = $("#nw").value.trim(), m = $("#nm").value.trim();
    if (!w || !m) { toast("Kelimeyi ve anlamını yaz"); return; }
    if (allWords().some(x => x.w.toLowerCase() === w.toLowerCase())) {
      const x = allWords().find(x => x.w.toLowerCase() === w.toLowerCase()); const st = S.words[x.w];
      if (st && st.k) unmarkKnown("w", x); else if (!st) S.words[x.w] = { s: 0, d: Date.now(), k: false };
      save(); toast("Bu kelime listede vardı, tekrar sırasına alındı"); $("#nw").value = $("#nm").value = ""; return;
    }
    S.custom = S.custom || []; S.custom.push({ w, m, e: "" }); save();
    $("#nw").value = $("#nm").value = ""; toast("Eklendi ✓");
  };
}
let playing = false;
function renderListenOne() {
  const Lx = LISTENINGS.find(x => x.id === cur.arg); cur.back = "listening"; setHead(Lx.title, true);
  const hidden = cur.hide !== false;
  app.innerHTML = `
   <div class="card">
    <div class="row"><span class="tag">${Lx.level}</span></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="pa" style="flex:1">▶ Tümünü dinle</button><button class="btn sec" id="st">■</button></div>
    ${rateHTML()}
   </div>
   <div class="card">
    <div class="row"><h3 style="flex:1;margin:0">Metin</h3><button class="btn ghost sm" id="tg">${hidden ? "👁 Metni göster" : "🙈 Metni gizle"}</button></div>
    <div class="${hidden ? "blur" : ""}" id="lines">${Lx.lines.map((ln, i) => `<div class="line" data-i="${i}"><span class="who ${ln[0] ? "b" : ""}">${ln[0] ? "B" : "A"}</span><span class="tx">${esc(ln[1])}</span><button class="spk" data-p="${i}" style="width:34px;height:34px;font-size:15px">▶</button></div>`).join("")}</div>
   </div>
   <div class="card"><h3>Sorular</h3>${quizHTML(Lx.questions, "l")}</div>`;
  const v1 = pickVoice(), v2 = secondVoice(v1);
  const vo = sp => sp ? (v2 ? { voice: v2 } : { voice: v1, pitch: 0.75 }) : { voice: v1, pitch: 1.1 };
  const hl = i => app.querySelectorAll(".line").forEach(x => x.classList.toggle("playing", +x.dataset.i === i));
  const playFrom = i => { if (!playing || i >= Lx.lines.length) { playing = false; hl(-1); return; } hl(i); const ln = Lx.lines[i]; speak(ln[1], Object.assign({ queue: true, onend: () => setTimeout(() => playFrom(i + 1), 350) }, vo(ln[0]))); };
  $("#pa").onclick = () => { stopSpeak(); playing = true; markActive(); playFrom(0); };
  $("#st").onclick = () => { playing = false; stopSpeak(); hl(-1); };
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { playing = false; const i = +b.dataset.p; hl(i); speak(Lx.lines[i][1], Object.assign({ onend: () => hl(-1) }, vo(Lx.lines[i][0]))); });
  app.querySelectorAll(".blur .tx").forEach(t => t.onclick = () => t.classList.toggle("show"));
  $("#tg").onclick = () => { playing = false; stopSpeak(); cur.hide = !hidden; renderListenOne(); };
  bindVoiceControls(() => { playing = false; stopSpeak(); renderListenOne(); });
  bindQuiz(Lx.questions, "l", sc => { S.listening[Lx.id] = sc; save(); });
}

// =====================================================================
//  Ayarlar
// =====================================================================
function renderSettings() {
  cur.back = "home"; setHead("Ayarlar", true);
  app.innerHTML = `
   <div class="card">
    <label class="set">Her derste yeni kelime/kalıp sayısı</label>
    <div class="seg" id="np">${[3, 5, 7, 10].map(n => `<button data-n="${n}" class="${S.settings.newPerLesson === n ? "on" : ""}">${n}</button>`).join("")}</div>
    <label class="set">Günlük XP hedefi</label>
    <div class="seg" id="dg">${[20, 30, 50, 80].map(n => `<button data-n="${n}" class="${S.settings.dailyGoal === n ? "on" : ""}">${n}</button>`).join("")}</div>
    <label class="set">Doğru/yanlış sesi</label>
    <div class="seg" id="snd"><button data-v="1" class="${S.settings.sound ? "on" : ""}">Açık</button><button data-v="0" class="${!S.settings.sound ? "on" : ""}">Kapalı</button></div>
    ${voiceSelectHTML()}${rateHTML()}
   </div>
   <div class="card"><h3>Ses testi</h3><div class="sm mut">Ses gelmiyorsa bu testi çalıştır.</div>
    <button class="btn sec block" style="margin-top:10px" id="dt">🔊 Ses testini başlat</button><pre id="dto" class="sm" style="white-space:pre-wrap;margin:10px 0 0"></pre></div>
   <div class="card"><h3>Yedekleme</h3>
    <div class="sm mut">İlerlemen bu cihazda, bu tarayıcıda saklanır. Telefon değiştirirsen ya da tarayıcı verilerini silersen kaybolmaması için ara sıra yedek al. Yedeği başka cihazda yükleyerek ilerlemeni taşıyabilirsin.</div>
    <button class="btn sec block" style="margin-top:10px" id="ex">⬇️ Yedeği indir</button>
    <label class="btn sec block center" style="margin-top:8px;display:block">⬆️ Yedeği yükle<input type="file" id="im" accept="application/json,.json" style="display:none"></label>
    <button class="btn ghost block" style="margin-top:8px;color:var(--bad)" id="rs">Tüm ilerlemeyi sıfırla</button></div>
   <div class="card sm mut">İpucu: Safari'de Paylaş › "Ana Ekrana Ekle" ile uygulamayı telefonuna simge olarak ekleyebilirsin.</div>`;
  $("#np").querySelectorAll("button").forEach(b => b.onclick = () => { S.settings.newPerLesson = +b.dataset.n; save(); renderSettings(); });
  $("#dg").querySelectorAll("button").forEach(b => b.onclick = () => { S.settings.dailyGoal = +b.dataset.n; save(); renderSettings(); });
  $("#snd").querySelectorAll("button").forEach(b => b.onclick = () => { S.settings.sound = b.dataset.v === "1"; save(); renderSettings(); beep(true); });
  bindVoiceControls(renderSettings);
  $("#dt").onclick = () => {
    const out = $("#dto"), log = m => { out.textContent += m + "\n"; }; out.textContent = "";
    const ok = "speechSynthesis" in window; log("Seslendirme desteği: " + (ok ? "var" : "YOK")); if (!ok) return;
    log("Toplam ses: " + speechSynthesis.getVoices().length + " · İngilizce ses: " + VOICES.length);
    const v = pickVoice(); log("Seçili ses: " + (v ? `${v.name} (${v.lang})` : "yok"));
    const u = new SpeechSynthesisUtterance("Hello, can you hear me?"); u.lang = "en-US"; let started = false;
    u.onstart = () => { started = true; log("✓ Ses başladı"); }; u.onend = () => log("✓ Ses bitti"); u.onerror = e => log("✗ Hata: " + (e.error || "bilinmiyor"));
    _utt = u; try { speechSynthesis.cancel(); speechSynthesis.resume(); } catch (e) { } speechSynthesis.speak(u);
    setTimeout(() => { if (!started) log("✗ 3 saniyede ses başlamadı."); }, 3000);
  };
  $("#ex").onclick = () => { const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ingilizce-yedek-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); };
  $("#im").onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const d = JSON.parse(rd.result); if (!d.words) throw 0; S = Object.assign(defaults(), d); S.settings = Object.assign(defaults().settings, d.settings || {}); save(); location.reload(); } catch (err) { toast("Dosya okunamadı"); } }; rd.readAsText(f); };
  $("#rs").onclick = () => { if (confirm("Tüm ilerlemen silinecek. Emin misin?")) { S = defaults(); S.v = 2; save(); toast("Sıfırlandı"); go("home"); } };
}

render();
