{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TOPICS = window.TOPICS || [];
const STAGES = [
  { k: "learn", n: "Học từ", ic: "s-learn" },
  { k: "write", n: "Luyện viết", ic: "s-write" },
  { k: "match", n: "Ghép cặp", ic: "s-match" },
  { k: "quiz", n: "Thử thách", ic: "s-quiz" },
  { k: "talk", n: "Hội thoại", ic: "s-talk" }
];
const LEVELS = ["Cún tập sự", "Cún lễ tân", "Cún phục vụ chăm chỉ", "Cún trưởng ca", "Cún giám sát", "Cún quản lý nhà hàng", "Cún quản lý khách sạn", "Cún tổng quản"];
const BOX_DAYS = [0, 1, 2, 4, 7, 15, 30];
const pad2 = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); const t = new Date(y, m - 1, d + n); return dayKey(t); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const fmtMin = s => { const m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + " giờ " + (m % 60) + " ph" : m + " phút"; };

/* ---------- Dữ liệu người học ---------- */
const S = { profile: { xp: 0, goal: 120, stages: {}, known: 0, talk: {} }, srs: {}, days: {}, mine: {} };
let mode = "local", db = null, base = "";
const LS = "cun-hoc-v1";
function loadLocal() { try { const j = JSON.parse(localStorage.getItem(LS) || "null"); if (j) { Object.assign(S.profile, j.profile || {}); S.srs = j.srs || {}; S.days = j.days || {}; S.mine = j.mine || {}; } } catch (e) { } }
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } }
const queue = new Map(); let flushing = false, flushT = 0;
function put(coll, id, data) { saveLocal(); if (mode !== "cloud") return; queue.set(coll + "|" + id, { coll, id, data }); clearTimeout(flushT); flushT = setTimeout(flush, 700); }
function del(coll, id) { saveLocal(); if (mode !== "cloud") return; queue.set(coll + "|" + id, { coll, id, del: true }); clearTimeout(flushT); flushT = setTimeout(flush, 300); }
async function flush() {
  if (flushing || !db) return; flushing = true; setSync("Đang lưu…");
  while (queue.size) {
    const [k, v] = queue.entries().next().value; queue.delete(k);
    try { const ref = db.collection(v.coll).doc(v.id); if (v.del) await ref.delete(); else await ref.set(JSON.parse(JSON.stringify(v.data))); }
    catch (e) { console.warn("save", e); setSync("Lỗi lưu, sẽ thử lại"); queue.set(k, v); flushing = false; setTimeout(flush, 5000); return; }
  }
  flushing = false; setSync("Đã đồng bộ");
}
const C = { prof: () => base, srs: () => base + "/lists/srs", days: () => base + "/lists/days", mine: () => base + "/lists/mine" };
const saveProfile = () => put(C.prof(), "profile", S.profile);
const saveSrs = id => put(C.srs(), id, S.srs[id]);
const saveDay = k => put(C.days(), k, S.days[k]);
function setSync(t) { const el = $("#sync"); if (el) el.textContent = t; }
const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);

async function initStore() {
  loadLocal();
  try {
    const cl = window.claude; if (!cl || !cl.use) throw new Error("no claude");
    const [d, u] = await timeout(Promise.all([cl.use("db"), cl.use("user")]), 15000);
    if (!d || !u) throw new Error("no db");
    const uid = await timeout(u.id(), 10000); if (!uid) throw new Error("no uid");
    db = d; base = "data/users/" + uid;
    const [p, sr, dy, mn] = await timeout(Promise.all([
      db.collection(C.prof()).doc("profile").get(), db.collection(C.srs()).get(), db.collection(C.days()).get(), db.collection(C.mine()).get()
    ]), 12000);
    const cloudEmpty = !p.exists && !sr.docs.length && !dy.docs.length && !mn.docs.length;
    if (cloudEmpty && (p.metadata && p.metadata.fromCache)) throw new Error("cache only");
    const hasLocal = Object.keys(S.srs).length || Object.keys(S.days).length || Object.keys(S.mine).length || S.profile.xp;
    if (!cloudEmpty) {
      S.profile = Object.assign({ xp: 0, goal: 120, stages: {}, known: 0, talk: {} }, p.exists ? p.data() : {});
      S.srs = {}; sr.docs.forEach(x => { const v = x.data(); if (v && v.id) S.srs[v.id] = { ...v }; });
      S.days = {}; dy.docs.forEach(x => { const v = x.data(); if (v && v.date) S.days[v.date] = { ...v }; });
      S.mine = {}; mn.docs.forEach(x => { const v = x.data(); if (v && v.id) S.mine[v.id] = { ...v }; });
      mode = "cloud"; saveLocal();
    } else {
      mode = "cloud";
      if (hasLocal) { saveProfile(); Object.keys(S.srs).forEach(saveSrs); Object.keys(S.days).forEach(saveDay); Object.keys(S.mine).forEach(id => put(C.mine(), id, S.mine[id])); }
    }
    setSync("Đã đồng bộ");
  } catch (e) {
    mode = "local"; setSync("Lưu trên máy này");
  }
}

/* ---------- Thời gian học, XP, chuỗi ngày ---------- */
function today() { const k = dayKey(); if (!S.days[k]) S.days[k] = { date: k, sec: 0, xp: 0, learned: 0 }; return S.days[k]; }
let lastAct = Date.now(), daySaveT = 0, speaking = false;
["pointerdown", "keydown", "scroll", "touchstart"].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
setInterval(() => {
  if (document.hidden) return;
  if (Date.now() - lastAct > 90000 && !speaking) return;
  const d = today(); d.sec += 10;
  clearTimeout(daySaveT); daySaveT = setTimeout(() => saveDay(d.date), 20000);
  if (d.sec % 60 === 0) refreshTop();
}, 10000);
addEventListener("visibilitychange", () => { if (document.hidden) { saveDay(today().date); flush(); } });
function addXp(n) { S.profile.xp = (S.profile.xp || 0) + n; const d = today(); d.xp += n; saveProfile(); saveDay(d.date); refreshTop(); }
function streak() {
  let k = dayKey(), n = 0; const ok = k2 => S.days[k2] && (S.days[k2].sec >= 120 || S.days[k2].xp > 0);
  if (!ok(k)) k = addDays(k, -1);
  while (ok(k)) { n++; k = addDays(k, -1); }
  return n;
}
const level = () => Math.floor((S.profile.xp || 0) / 300);
function refreshTop() {
  $("#tStreak").textContent = streak(); $("#tXp").textContent = S.profile.xp || 0;
  const n = dueList().length, b = $("#dueB"); b.hidden = !n; b.textContent = n;
}
let toastT = 0;
function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }

/* ---------- Từ vựng & ôn tập ngắt quãng ---------- */
const allWords = () => { const a = []; TOPICS.forEach(t => t.words.forEach(w => a.push({ ...w, topic: t.id }))); Object.values(S.mine).forEach(w => a.push({ ...w, topic: "mine" })); return a; };
const findWord = id => allWords().find(w => w.id === id);
function grade(id, g) { // g: 0 quên, 1 hơi nhớ, 2 nhớ
  const s = S.srs[id] || { id, box: 0, right: 0, wrong: 0 };
  const first = !S.srs[id];
  if (g === 0) { s.box = 1; s.wrong++; } else if (g === 1) { s.box = Math.max(1, s.box); s.right++; } else { s.box = Math.min(6, s.box + 1); s.right++; }
  s.due = addDays(dayKey(), g === 0 ? 0 : BOX_DAYS[s.box]); s.last = dayKey();
  S.srs[id] = s; saveSrs(id);
  if (first) { const d = today(); d.learned++; saveDay(d.date); }
  refreshTop();
}
function markWrong(id) { const s = S.srs[id]; if (!s) return; s.wrong++; s.box = 1; s.due = dayKey(); saveSrs(id); }
function markRight(id) { const s = S.srs[id]; if (!s) return; s.right++; saveSrs(id); }
const dueList = () => { const k = dayKey(); return allWords().filter(w => S.srs[w.id] && S.srs[w.id].due <= k); };
const learnedCount = () => Object.values(S.srs).filter(s => s.box >= 1).length;
const masteredCount = () => Object.values(S.srs).filter(s => s.box >= 4).length;

/* ---------- Giọng đọc ---------- */
let tts = null, rate = 1, warned = false;
if (window.claude && window.claude.use) window.claude.use("tts").then(t => { tts = t; }).catch(() => { });
function webSpeak(text, r) {
  return new Promise(res => {
    try {
      const s = window.speechSynthesis; if (!s) return res(false);
      const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; u.rate = (r || rate) * 0.95;
      const v = s.getVoices().find(v => /zh[-_]CN/i.test(v.lang)) || s.getVoices().find(v => /^zh/i.test(v.lang)); if (v) u.voice = v;
      u.onend = () => res(true); u.onerror = () => res(false); s.cancel(); s.speak(u);
    } catch (e) { res(false); }
  });
}
async function speak(text, voice) {
  speaking = true;
  try {
    if (tts) { try { await tts.speak(text, { language: "zh-CN", voice, rate }); return true; } catch (e) { if (e && e.code === "not_granted") tts = null; else if (e && (e.code === "viewer_stopped" || e.code === "busy")) return false; } }
    const ok = await webSpeak(text, rate); if (!ok && !warned) { warned = true; toast("Thiết bị chưa có giọng đọc tiếng Trung"); } return ok;
  } finally { speaking = false; }
}
function stopSpeak() { try { tts && tts.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) { e.stopPropagation(); speak(b.dataset.say); } });
const sayBtn = (t, sm) => `<button class="sbtn${sm ? " sm" : ""}" data-say="${esc(t)}" aria-label="Nghe"><svg><use href="#spk"/></svg></button>`;

/* ---------- Hỏi Claude ---------- */
let sampleP = null;
const getSample = () => sampleP || (sampleP = (window.claude && window.claude.use ? window.claude.use("sample") : Promise.resolve(null)).catch(() => null));

/* ---------- Điều hướng ---------- */
function route() {
  const v = (location.hash || "#map").slice(1);
  const name = ["map", "review", "mine", "stats"].includes(v) ? v : "map";
  document.querySelectorAll(".nav a").forEach(a => a.dataset.v === name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  ({ map: viewMap, review: viewReview, mine: viewMine, stats: viewStats })[name]();
  scrollTo(0, 0);
}
addEventListener("hashchange", route);

const stars = (n, max = 3) => `<span class="stars">${Array.from({ length: max }, (_, i) => `<svg class="${i < n ? "on" : ""}"><use href="#star"/></svg>`).join("")}</span>`;
function ring(p) { const r = 24, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--pink2)" stroke-width="7"/><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--pink)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, p))}" transform="rotate(-90 29 29)"/></svg>`; }

function nextStop() { for (const t of TOPICS) for (const s of STAGES) if (!S.profile.stages[t.id + "." + s.k]) return t.id + "." + s.k; return ""; }
function cheer() {
  const d = today(), g = S.profile.goal * 60, due = dueList().length;
  if (d.sec >= g) return "Hôm nay bạn đạt mục tiêu rồi! Đậu Đậu tự hào lắm!";
  if (due) return `Có ${due} từ đến hạn ôn, ôn trước rồi học tiếp nha!`;
  if (!Object.keys(S.srs).length) return "Bắt đầu với chặng Học từ ở đảo Lễ tân nhé!";
  return "Đi tiếp con đường nào, mỗi chặng là một khúc xương!";
}
function viewMap() {
  const d = today(), g = S.profile.goal * 60, lv = level(), nx = nextStop();
  const xs = ["0px", "70px", "110px", "40px", "-60px"];
  $("#view").innerHTML = `
  <section class="hero pop"><div><h1>Chào bạn, hôm nay mình học gì nè?</h1>
   <div class="bubble">${esc(cheer())}</div></div><svg class="dogbig" role="img" aria-label="Chú cún Đậu Đậu"><use href="#dog"/></svg></section>
  <div class="goalrow">
   <div class="card stat">${ring(d.sec / g)}<div><b>${Math.round(d.sec / 60)}/${S.profile.goal}</b><small>phút hôm nay</small></div></div>
   <div class="card stat"><svg class="ic" style="width:44px;height:44px;color:#ff8a4c"><use href="#flame"/></svg><div><b>${streak()} ngày</b><small>chuỗi ngày học</small></div></div>
   <div class="card stat"><svg class="ic" style="width:44px;height:44px;color:var(--sun)"><use href="#bone"/></svg><div><b>Cấp ${lv + 1}</b><small>${esc(LEVELS[Math.min(lv, LEVELS.length - 1)])} · ${(S.profile.xp || 0) % 300}/300</small></div></div>
  </div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>Hành trình tới HSK 5</b><span class="mute">${(S.profile.known || 0) + learnedCount()} / ${window.HSK5_TARGET} từ</span></div>
   <div class="bar" style="margin-top:8px"><i style="width:${Math.max(1, ((S.profile.known || 0) + learnedCount()) / window.HSK5_TARGET * 100)}%"></i></div>
   <small class="mute">Gồm số từ bạn đã biết từ trước (chỉnh ở trang Tiến độ) và từ đã học trong app.</small></div>
  ${TOPICS.map((t, ti) => {
    const done = STAGES.filter(s => S.profile.stages[t.id + "." + s.k]).length;
    return `<section class="isle" style="--c:${t.color}">
     <svg class="deco" style="right:16px;top:22px"><use href="#paw"/></svg><svg class="deco" style="left:14px;bottom:18px;transform:rotate(-20deg)"><use href="#bone"/></svg>
     <h2>Đảo ${ti + 1}: ${esc(t.name)}<span class="zh">${esc(t.zh)}</span></h2>
     <div class="mute" style="font-weight:700">${done}/5 chặng · ${t.words.length} từ · 1 hội thoại</div>
     <div class="path">${STAGES.map((s, i) => {
      const st = S.profile.stages[t.id + "." + s.k] || 0, key = t.id + "." + s.k;
      return `<div class="stop${st ? " done" : ""}" style="--x:${xs[i]}"><button data-go="${key}" aria-label="${esc(s.n)}"><svg><use href="#${s.ic}"/></svg></button>
        <span class="lb">${esc(s.n)}</span>${stars(st)}${key === nx ? `<svg class="here" aria-hidden="true"><use href="#dog"/></svg>` : ""}</div>`;
    }).join("")}</div></section>`;
  }).join("")}
  <p class="mute" style="text-align:center;margin:20px 0 30px">Đợt 2 sẽ thêm đảo mới: ngữ pháp HSK 3–4, nghe hiểu và nhập vai với AI.</p>`;
  document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { const [tid, k] = b.dataset.go.split("."); openStage(tid, k); });
}

/* ---------- Màn chơi ---------- */
let onClose = null;
function openPlay(title, extra = "") { $("#pTitle").textContent = title; $("#pExtra").innerHTML = extra; setBar(0); $("#play").hidden = false; document.body.style.overflow = "hidden"; $("#play").scrollTop = 0; }
function closePlay() { stopSpeak(); if (onClose) { const f = onClose; onClose = null; f(); } $("#play").hidden = true; document.body.style.overflow = ""; $("#pBody").innerHTML = ""; route(); }
$("#pClose").onclick = closePlay;
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#play").hidden) closePlay(); });
const setBar = p => { $("#pBar").style.width = Math.round(p * 100) + "%"; };
const body = () => $("#pBody");
function finishStage(tid, k, st, msg) {
  const key = tid + "." + k, prev = S.profile.stages[key] || 0;
  if (tid !== "rev") { S.profile.stages[key] = Math.max(prev, st); saveProfile(); }
  addXp(20 + st * 10);
  setBar(1);
  body().innerHTML = `<div class="done pop"><svg class="d"><use href="#dog"/></svg><h2 style="font-size:34px">Giỏi quá!</h2>${stars(st)}<p>${esc(msg)}</p>
   <p style="font-weight:800">+${20 + st * 10} xương</p><div class="row" style="justify-content:center">${tid === "rev" ? "" : `<button class="btn soft" id="again">Chơi lại</button>`}<button class="btn" id="back">${tid === "rev" ? "Xong" : "Về bản đồ"}</button></div></div>`;
  if ($("#again")) $("#again").onclick = () => openStage(tid, k); $("#back").onclick = closePlay;
}
function openStage(tid, k) {
  const t = TOPICS.find(x => x.id === tid); if (!t) return;
  ({ learn: stLearn, write: stWrite, match: stMatch, quiz: stQuiz, talk: stTalk })[k](t);
}

/* Thẻ từ có mở rộng */
function wordCard(w, flipped) {
  const ex = (a, sm) => (a || []).map(x => `<span class="chip"><b class="hz">${esc(x[0])}</b><span class="mute">${esc(x[1])}</span>${sm ? "" : `<span>${esc(x[2])}</span>`}${sayBtn(x[0], 1)}</span>`).join(" ") || `<span class="mute">Không có</span>`;
  const sent = s => s && s[0] ? `<div class="sent">${sayBtn(s[0], 1)}<div><div class="zh">${esc(s[0])}</div><small>${esc(s[1])}</small><div>${esc(s[2])}</div></div></div>` : "";
  return `<div class="card wcard pop">
    <div class="big">${esc(w.hz)}</div>
    <div class="row" style="justify-content:center">${sayBtn(w.hz)}</div>
    ${flipped ? `<div class="py" style="margin-top:6px">${esc(w.py)}</div><div class="hv">${esc(w.hv || "")}${w.pos ? " · " + esc(w.pos) : ""}</div><div class="mean">${esc(w.vi)}</div>
    <div class="exp">
     <div class="box" style="--c:var(--mint)"><h4><i></i>Đồng nghĩa / gần nghĩa</h4>${ex(w.syn)}</div>
     <div class="box" style="--c:var(--lav)"><h4><i></i>Trái nghĩa / đối lập</h4>${ex(w.ant)}</div>
     <div class="box wide" style="--c:var(--sun)"><h4><i></i>Dùng khi nào?</h4>${esc(w.ctx || "")}</div>
     <div class="box" style="--c:var(--pink)"><h4><i></i>Trong công việc</h4>${sent(w.w)}</div>
     <div class="box" style="--c:var(--pink)"><h4><i></i>Trong đời sống</h4>${sent(w.d)}</div>
     <div class="box wide" style="--c:var(--red)"><h4><i></i>Dễ nhầm với</h4>${(w.cf || []).map(c => `<div class="cf"><b class="hz">${esc(c[0])}</b><b>${esc(c[1])}</b> · ${esc(c[2])}<div class="mute">${esc(c[3] || "")}</div></div>`).join("") || `<span class="mute">Không có</span>`}</div>
    </div>` : `<p class="mute">Đọc thử rồi nhớ lại: nghĩa là gì, đọc thế nào?</p>`}
  </div>`;
}
function runCards(title, words, { onDone, stageKey, tid }) {
  let i = 0, flipped = false, remember = 0;
  openPlay(title);
  const draw = () => {
    if (i >= words.length) { onDone(remember, words.length); return; }
    setBar(i / words.length); const w = words[i];
    body().innerHTML = `<p class="mute" style="text-align:center;font-weight:800">Thẻ ${i + 1}/${words.length}</p>${wordCard(w, flipped)}
     ${flipped ? `<div class="srs"><button class="btn soft" data-g="0">Chưa nhớ</button><button class="btn sun" data-g="1">Hơi nhớ</button><button class="btn mint" data-g="2">Nhớ rồi</button></div>`
        : `<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" id="flip">Lật thẻ xem mở rộng</button></div>`}`;
    if (!flipped) { $("#flip").onclick = () => { flipped = true; draw(); }; speak(w.hz); }
    body().querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const g = +b.dataset.g; grade(w.id, g); if (g === 2) remember++; addXp(2); i++; flipped = false; draw(); $("#play").scrollTop = 0; });
  };
  draw();
}
function stLearn(t) {
  runCards("Học từ · " + t.name, t.words, {
    onDone: (r, n) => finishStage(t.id, "learn", r >= n * .8 ? 3 : r >= n * .5 ? 2 : 1, `Bạn nhớ ${r}/${n} từ. Từ chưa nhớ sẽ hiện lại trong mục Ôn tập.`)
  });
}

/* Luyện viết */
let strokesP = null;
const strokes = () => strokesP || (strokesP = fetch("strokes.json").then(r => r.json()).catch(() => ({})));
function stWrite(t) {
  openPlay("Luyện viết · " + t.name);
  let cur = 0, mode2 = "trace", writers = [], doneWords = new Set(), mistakes = 0;
  const W = t.words;
  if (!window.HanziWriter) { body().innerHTML = `<div class="card">Chưa tải được công cụ luyện viết. Kiểm tra mạng rồi mở lại chặng này nhé.</div>`; return; }
  const draw = () => {
    const w = W[cur]; setBar(doneWords.size / W.length);
    const chars = [...w.hz].filter(c => /\p{Script=Han}/u.test(c));
    const size = Math.min(300, Math.max(200, Math.floor((Math.min(innerWidth, 860) - 60) / Math.min(chars.length, 2))));
    body().innerHTML = `<div class="wlist" role="toolbar" aria-label="Chọn từ">${W.map((x, i) => `<button aria-pressed="${i === cur}" class="${doneWords.has(i) ? "ok" : ""}" data-i="${i}">${esc(x.hz)}</button>`).join("")}</div>
     <div class="row" style="justify-content:space-between;margin-top:8px"><div><span class="py">${esc(w.py)}</span> · <b>${esc(w.vi)}</b></div>${sayBtn(w.hz)}</div>
     <div class="row" style="margin-top:12px"><div class="seg" role="group" aria-label="Chế độ">
      <button data-m="watch" aria-pressed="${mode2 === "watch"}">Xem nét</button><button data-m="trace" aria-pressed="${mode2 === "trace"}">Viết theo mẫu</button><button data-m="free" aria-pressed="${mode2 === "free"}">Viết thuộc lòng</button></div></div>
     <div class="pads">${chars.map((c, i) => `<div class="pad" id="pad${i}" style="width:${size}px;height:${size}px"></div>`).join("")}</div>
     <p class="mute" style="text-align:center">${mode2 === "watch" ? "Chạm vào ô để xem lại thứ tự nét." : mode2 === "trace" ? "Viết bằng Apple Pencil hoặc ngón tay theo nét mờ. Sai 2 lần sẽ có gợi ý." : "Không có nét mờ: thử viết từ trí nhớ!"}</p>
     <div class="row" style="justify-content:center"><button class="btn soft" id="redo">Viết lại</button>${doneWords.size >= Math.min(5, W.length) ? `<button class="btn mint" id="fin">Hoàn thành chặng</button>` : `<span class="mute">Viết xong ${Math.min(5, W.length)} từ để qua chặng (${doneWords.size}/${Math.min(5, W.length)})</span>`}</div>`;
    body().querySelectorAll("[data-i]").forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
    body().querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode2 = b.dataset.m; draw(); });
    $("#redo").onclick = draw;
    const fin = $("#fin"); if (fin) fin.onclick = () => finishStage(t.id, "write", mistakes <= doneWords.size * 2 ? 3 : mistakes <= doneWords.size * 5 ? 2 : 1, `Bạn đã viết ${doneWords.size} từ, sai ${mistakes} nét.`);
    writers = []; let left = chars.length;
    chars.forEach((c, i) => {
      const el = $("#pad" + i);
      const hw = HanziWriter.create(el, c, {
        width: size, height: size, padding: 14, showOutline: mode2 !== "free", strokeColor: "#4a2840", radicalColor: "#e2588e", outlineColor: "rgba(255,134,179,.35)",
        drawingColor: "#e2588e", drawingWidth: 22, highlightColor: "#6fd3b0", strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180, showCharacter: mode2 === "watch",
        charDataLoader: (ch, ok, bad) => { strokes().then(m => m[ch] ? ok(m[ch]) : bad(new Error("no data"))); }
      });
      writers.push(hw);
      if (mode2 === "watch") { setTimeout(() => hw.animateCharacter(), i * 900); el.onclick = () => hw.animateCharacter(); }
      else hw.quiz({
        leniency: 1.3, showHintAfterMisses: mode2 === "free" ? 3 : 2, highlightOnComplete: true,
        onMistake: () => { mistakes++; },
        onComplete: () => { el.classList.add("ok"); left--; if (!left) { const first = !doneWords.has(cur); doneWords.add(cur); if (first) addXp(3); toast("Đẹp lắm! " + w.hz); setTimeout(() => { if (first && cur < W.length - 1) { cur++; } draw(); }, 900); } }
      });
    });
  };
  draw();
}

/* Ghép cặp */
function stMatch(t) {
  let round = 0, mistakes = 0, start = Date.now(), timer = 0;
  openPlay("Ghép cặp · " + t.name, `<b id="clk">0s</b>`);
  onClose = () => clearInterval(timer);
  timer = setInterval(() => { const el = $("#clk"); if (el) el.textContent = Math.floor((Date.now() - start) / 1000) + "s"; }, 500);
  const rounds = [{ a: "hz", b: "vi", h: "Ghép chữ Hán với nghĩa" }, { a: "hz", b: "py", h: "Ghép chữ Hán với pinyin" }];
  const play = () => {
    if (round >= rounds.length) {
      clearInterval(timer); onClose = null; const sec = Math.floor((Date.now() - start) / 1000);
      return finishStage(t.id, "match", mistakes <= 1 && sec < 90 ? 3 : mistakes <= 4 ? 2 : 1, `Hoàn thành trong ${sec} giây, nhầm ${mistakes} lần.`);
    }
    const R = rounds[round], ws = pick(t.words, 6);
    const L = shuffle(ws), Rr = shuffle(ws); let sel = null, left = ws.length;
    setBar(round / rounds.length);
    body().innerHTML = `<p class="q">${esc(R.h)} <span class="mute" style="font-size:15px">(vòng ${round + 1}/${rounds.length})</span></p>
     <div class="mgrid"><div class="mcol">${L.map(w => `<button class="tile hz" data-s="L" data-id="${esc(w.id)}">${esc(w[R.a])}</button>`).join("")}</div>
     <div class="mcol">${Rr.map(w => `<button class="tile${R.b === "py" ? "" : ""}" data-s="R" data-id="${esc(w.id)}">${esc(w[R.b])}</button>`).join("")}</div></div>`;
    body().querySelectorAll(".tile").forEach(b => b.onclick = () => {
      if (b.classList.contains("gone")) return;
      if (b.dataset.s === "L") speak(findWord(b.dataset.id).hz);
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
      if (sel.dataset.id === b.dataset.id) {
        sel.classList.add("gone"); b.classList.add("gone"); markRight(b.dataset.id); sel = null; left--;
        if (!left) { round++; setTimeout(play, 400); }
      } else {
        mistakes++; markWrong(b.dataset.id); const a = sel; [a, b].forEach(x => { x.classList.add("bad", "shake"); setTimeout(() => x.classList.remove("bad", "shake", "sel"), 450); }); sel = null;
      }
    });
  };
  play();
}

/* Thử thách */
function makeQs(words, pool) {
  const qs = [];
  const others = (w, f, n) => pick(pool.filter(x => x.id !== w.id && x[f] !== w[f]), n).map(x => x[f]);
  for (const w of shuffle(words)) {
    const types = ["mean", "rev", "listen"];
    if (w.w && w.w[0] && w.w[0].includes(w.hz) && w.cf && w.cf.length) types.push("trap", "trap");
    const ty = types[Math.floor(Math.random() * types.length)];
    if (ty === "mean") qs.push({ w, ty, q: `<span class="zh">${esc(w.hz)}</span> nghĩa là gì?`, a: w.vi, opts: shuffle([w.vi, ...others(w, "vi", 3)]), hz: false });
    else if (ty === "rev") qs.push({ w, ty, q: `Chọn chữ Hán cho: “${esc(w.vi)}”`, a: w.hz, opts: shuffle([w.hz, ...others(w, "hz", 3)]), hz: true });
    else if (ty === "listen") qs.push({ w, ty, q: `Nghe và chọn từ đúng ${sayBtn(w.hz)}`, a: w.hz, opts: shuffle([w.hz, ...others(w, "hz", 3)]), hz: true, say: w.hz });
    else {
      const cfs = w.cf.map(c => c[0].split(/\s/)[0]).filter(x => x && x !== w.hz).slice(0, 2);
      const opts = shuffle([...new Set([w.hz, ...cfs, ...others(w, "hz", 3)])].slice(0, 4));
      qs.push({ w, ty, q: `Điền vào chỗ trống (cẩn thận từ dễ nhầm!):<br><span class="zh">${esc(w.w[0].replace(w.hz, "＿＿"))}</span><br><small class="mute">${esc(w.w[2])}</small>`, a: w.hz, opts: opts.includes(w.hz) ? opts : [w.hz, ...opts.slice(1)], hz: true });
    }
  }
  return qs;
}
function stQuiz(t, custom) {
  const pool = allWords();
  const qs = makeQs(custom || pick(t.words, 8).concat(pick(t.words, 2)), pool).slice(0, 10);
  let i = 0, hearts = 3, right = 0;
  openPlay(custom ? "Thử thách ôn tập" : "Thử thách · " + t.name, `<span class="hearts" id="hearts"></span>`);
  const drawHearts = () => { $("#hearts").innerHTML = [0, 1, 2].map(k => `<svg class="${k < hearts ? "" : "off"}"><use href="#heart"/></svg>`).join(""); };
  const draw = () => {
    drawHearts(); setBar(i / qs.length);
    if (hearts <= 0 || i >= qs.length) {
      if (custom) { addXp(right * 3); body().innerHTML = `<div class="done pop"><svg class="d"><use href="#dog"/></svg><h2>Đúng ${right}/${qs.length}</h2><p>Từ sai đã được đưa lại vào Ôn tập.</p><button class="btn" id="back">Xong</button></div>`; $("#back").onclick = closePlay; return; }
      if (hearts <= 0) { body().innerHTML = `<div class="done pop"><svg class="d"><use href="#dog"/></svg><h2>Hết tim mất rồi!</h2><p>Bạn đúng ${right} câu. Ôn lại thẻ từ rồi thử lại nha.</p><div class="row" style="justify-content:center"><button class="btn soft" id="again">Thử lại</button><button class="btn" id="back">Về bản đồ</button></div></div>`; $("#again").onclick = () => stQuiz(t); $("#back").onclick = closePlay; return; }
      return finishStage(t.id, "quiz", hearts, `Đúng ${right}/${qs.length} câu, còn ${hearts} tim.`);
    }
    const q = qs[i];
    body().innerHTML = `<p class="mute" style="font-weight:800">Câu ${i + 1}/${qs.length}</p><div class="q">${q.q}</div>
     <div class="opts">${q.opts.map(o => `<button class="opt${q.hz ? " hz" : ""}" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="fb"></div>`;
    if (q.say) speak(q.say);
    body().querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (body().querySelector(".opt.right")) return;
      const ok = b.dataset.o === q.a;
      body().querySelectorAll(".opt").forEach(x => { if (x.dataset.o === q.a) x.classList.add("right"); });
      if (ok) { right++; markRight(q.w.id); addXp(5); } else { b.classList.add("wrong", "shake"); hearts--; markWrong(q.w.id); drawHearts(); }
      const w = q.w;
      $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"} pop"><div class="row">${sayBtn(w.hz, 1)}<b class="hz" style="font-size:22px">${esc(w.hz)}</b> <b>${esc(w.py)}</b> · ${esc(w.vi)}</div>
        ${!ok && w.cf && w.cf.length ? `<div style="margin-top:6px">Mẹo: ${esc(w.cf[0][0])} (${esc(w.cf[0][1])}) – ${esc(w.cf[0][3] || w.cf[0][2])}</div>` : ""}
        <button class="btn" id="nx" style="margin-top:10px;width:100%">Tiếp tục</button></div>`;
      $("#nx").onclick = () => { i++; draw(); $("#play").scrollTop = 0; };
      $("#nx").focus();
    });
  };
  draw();
}

/* Hội thoại: nghe → viết lại → Claude chấm → nói theo */
function stTalk(t) {
  const D = t.dialog; let tab = 0, show = false, trans = false, lastRes = null, draft = "";
  const best = () => (S.profile.talk || {})[t.id] || {};
  openPlay("Hội thoại · " + D.title);
  const voice = who => who === "A" ? "airy" : "rounded";
  async function playAll(from = 0, onlyB = false) {
    for (let k = from; k < D.lines.length; k++) {
      if ($("#play").hidden || tab !== curTab) return;
      const ln = D.lines[k];
      body().querySelectorAll(".ln").forEach((el, j) => el.classList.toggle("on", j === k));
      if (onlyB && ln[0] === "A") return k;
      const ok = await speak(ln[1], voice(ln[0])); if (!ok) return;
      await new Promise(r => setTimeout(r, 350));
    }
    body().querySelectorAll(".ln").forEach(el => el.classList.remove("on"));
  }
  let curTab = 0;
  const lineHtml = (ln, k, blur) => `<div class="ln ${ln[0]}${blur ? " blur" : ""}"><span class="who">${ln[0] === "A" ? "Bạn" : "Khách"}</span><div class="msg">
     <div class="row" style="${ln[0] === "B" ? "justify-content:flex-end" : ""}">${sayBtn(ln[1], 1)}<span class="zh">${esc(ln[1])}</span></div>
     <small class="pyl">${esc(ln[2])}</small>${trans ? `<div>${esc(ln[3])}</div>` : ""}</div></div>`;
  const draw = () => {
    curTab = tab; stopSpeak(); setBar(tab / 3);
    const tabs = `<div class="seg" role="tablist">${["1. Nghe", "2. Viết lại", "3. Nói theo"].map((n, k) => `<button role="tab" aria-pressed="${k === tab}" data-t="${k}">${n}</button>`).join("")}</div>
     <p class="mute" style="margin:10px 0 0">${esc(D.scene)}</p>`;
    if (tab === 0) {
      body().innerHTML = tabs + `<div class="row" style="margin:14px 0"><button class="btn" id="pa">Nghe cả đoạn</button>
       <div class="seg"><button data-r="0.8" aria-pressed="${rate === 0.8}">Chậm</button><button data-r="1" aria-pressed="${rate === 1}">Bình thường</button></div></div>
       <div class="row"><label class="chip"><input type="checkbox" id="sh" ${show ? "checked" : ""} style="width:auto"> Hiện lời thoại</label><label class="chip"><input type="checkbox" id="tr" ${trans ? "checked" : ""} style="width:auto"> Hiện dịch</label></div>
       <div class="lines">${D.lines.map((l, k) => lineHtml(l, k, !show)).join("")}</div>
       <p class="mute">Mẹo: nghe 2–3 lần khi chưa hiện lời, rồi sang bước 2 để viết lại.</p>
       <button class="btn mint" id="nextT" style="width:100%">Mình nghe xong, sang bước viết lại</button>`;
      $("#pa").onclick = () => playAll(0);
      $("#sh").onchange = e => { show = e.target.checked; draw(); }; $("#tr").onchange = e => { trans = e.target.checked; draw(); };
      body().querySelectorAll("[data-r]").forEach(b => b.onclick = () => { rate = +b.dataset.r; draw(); });
      $("#nextT").onclick = () => { tab = 1; draw(); };
    } else if (tab === 1) {
      body().innerHTML = tabs + `<div class="card" style="margin-top:14px"><b>Nghe lại và viết lại toàn bộ đoạn hội thoại</b>
       <p class="mute" style="margin:4px 0 10px">Mỗi câu một dòng. Viết chữ Hán, pinyin (có hoặc không dấu) đều được. Không nhớ thì cứ viết phần nghe được.</p>
       <div class="row" style="margin-bottom:10px"><button class="btn soft" id="pa">Nghe lại cả đoạn</button></div>
       <textarea id="ta" placeholder="Ví dụ:\n您好，欢迎光临！\nni hao, wo xiang ..." aria-label="Bài viết lại">${esc(draft)}</textarea>
       <div class="row" style="margin-top:12px"><button class="btn" id="chk">Nhờ Claude chấm</button><button class="btn soft" id="cmp">Tự so với bản gốc</button>
       ${best().score != null ? `<span class="mute">Điểm cao nhất: <b>${best().score}</b></span>` : ""}</div></div><div id="out"></div>`;
      $("#pa").onclick = () => playAll(0);
      const ta = $("#ta"); ta.oninput = () => { draft = ta.value; };
      $("#cmp").onclick = () => { $("#out").innerHTML = `<div class="lines">${D.lines.map((l, k) => lineHtml(l, k, false)).join("")}</div>`; };
      $("#chk").onclick = async () => {
        const txt = ta.value.trim(); if (txt.length < 4) { toast("Viết thêm chút rồi chấm nha"); return; }
        const sample = await getSample();
        if (!sample) { toast("Chức năng chấm bằng Claude chưa bật ở đây, mình mở bản gốc để bạn tự so nhé"); $("#cmp").click(); return; }
        const btn = $("#chk"); btn.disabled = true; btn.textContent = "Claude đang chấm…";
        try {
          const prompt = `Bạn là giáo viên tiếng Trung, chấm bài nghe-chép cho một sinh viên Việt Nam học ngành quản lý nhà hàng khách sạn (trình độ khoảng HSK 3-4).
Bản gốc của đoạn hội thoại (mỗi dòng một câu, đánh số):
${D.lines.map((l, k) => `${k + 1}. ${l[1]} (${l[2]})`).join("\n")}

Bài sinh viên nghe rồi viết lại (có thể là chữ Hán, pinyin có/không dấu, hoặc trộn lẫn; có thể thiếu câu hoặc gộp câu):
"""
${txt}
"""

Hãy so khớp từng câu gốc với phần tương ứng trong bài của sinh viên. Với pinyin không dấu thì chỉ chấm âm, không trừ điểm thanh điệu; với pinyin có dấu thì kiểm tra cả thanh điệu. Câu bị thiếu thì ghi yours là "" và ok=false.
Chỉ trả về JSON đúng dạng sau, không thêm chữ nào khác:
{"score": số nguyên 0-100, "lines": [{"i": số thứ tự câu gốc, "yours": "phần sinh viên viết cho câu này", "ok": true/false, "note": "nhận xét ngắn bằng tiếng Việt: sai/thiếu chữ nào, nghe nhầm âm hay thanh điệu nào; để trống nếu đúng"}], "tips": ["2-3 lời khuyên ngắn bằng tiếng Việt để luyện nghe tốt hơn, dựa trên lỗi cụ thể"]}`;
          const r = await sample.json(prompt, { modelTier: "default" });
          lastRes = r && typeof r === "object" ? r : null;
          if (!lastRes) throw new Error("bad");
          const sc = Math.max(0, Math.min(100, parseInt(lastRes.score, 10) || 0));
          S.profile.talk = S.profile.talk || {}; const b = S.profile.talk[t.id] || {};
          S.profile.talk[t.id] = { score: Math.max(b.score || 0, sc), shadow: b.shadow || 0, tries: (b.tries || 0) + 1 }; saveProfile(); addXp(10);
          const items = Array.isArray(lastRes.lines) ? lastRes.lines : [];
          $("#out").innerHTML = `<div class="card" style="margin-top:14px"><div class="row"><svg style="width:70px;height:66px"><use href="#dog"/></svg><div><b style="font-family:var(--disp);font-size:34px">${sc}/100</b><div class="mute">Điểm nghe chép</div></div></div>
            <div class="res">${D.lines.map((l, k) => { const it = items.find(x => +x.i === k + 1) || {}; const ok = !!it.ok; return `<div class="it ${ok ? "ok" : "no"}"><b>Câu ${k + 1}</b> ${ok ? "✓" : ""}
              <div class="zh hz" style="font-size:18px">${esc(l[1])}</div><small class="mute">${esc(l[2])}</small>
              ${it.yours != null ? `<div><span class="mute">Bạn viết:</span> ${esc(it.yours || "(thiếu)")}</div>` : ""}${it.note ? `<div style="margin-top:4px">${esc(it.note)}</div>` : ""}</div>`; }).join("")}</div>
            ${Array.isArray(lastRes.tips) && lastRes.tips.length ? `<h3 style="margin-top:14px">Lời khuyên</h3><ul>${lastRes.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
            <button class="btn mint" id="go3" style="width:100%;margin-top:10px">Sang bước nói theo</button></div>`;
          $("#go3").onclick = () => { tab = 2; draw(); };
        } catch (e) {
          if (e && e.code === "not_granted") toast("Bạn chưa cho phép hỏi Claude. Có thể tự so với bản gốc.");
          else if (e && e.code === "rate_limited") toast("Claude đang bận, thử lại sau ít phút nhé");
          else toast("Chưa chấm được, thử lại nhé");
        } finally { const b2 = $("#chk"); if (b2) { b2.disabled = false; b2.textContent = "Nhờ Claude chấm"; } }
      };
    } else {
      let k = 0, role = true;
      const sh = () => {
        const ln = D.lines[k]; setBar(2 / 3 + (k / D.lines.length) / 3);
        const mine = role ? ln[0] === "A" : true;
        body().innerHTML = tabs + `<div class="row" style="margin:14px 0"><div class="seg"><button data-role="1" aria-pressed="${role}">Đóng vai lễ tân/phục vụ</button><button data-role="0" aria-pressed="${!role}">Nói theo từng câu</button></div></div>
         <p class="mute" style="font-weight:800">Câu ${k + 1}/${D.lines.length} · ${mine ? "Lượt của bạn: nghe mẫu rồi nói to theo" : "Khách nói, bạn lắng nghe"}</p>
         <div class="lines">${lineHtml(ln, k, false)}</div>
         <div class="row" style="justify-content:center">${sayBtn(ln[1])}<span class="mute">Bấm loa để nghe lại${mine ? ", rồi tự nói 2–3 lần" : ""}</span></div>
         <div class="row" style="justify-content:center;margin-top:16px"><button class="btn soft" id="pv" ${k ? "" : "disabled"}>Câu trước</button><button class="btn" id="nx">${k < D.lines.length - 1 ? (mine ? "Mình nói xong, câu tiếp" : "Tiếp") : "Hoàn thành"}</button></div>`;
        body().querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = +b.dataset.t; draw(); });
        body().querySelectorAll("[data-role]").forEach(b => b.onclick = () => { role = b.dataset.role === "1"; sh(); });
        $("#pv").onclick = () => { k--; sh(); };
        $("#nx").onclick = () => {
          if (k < D.lines.length - 1) { k++; sh(); return; }
          S.profile.talk = S.profile.talk || {}; const b = S.profile.talk[t.id] || {}; b.shadow = (b.shadow || 0) + 1; S.profile.talk[t.id] = b; saveProfile();
          const sc = b.score || 0;
          finishStage(t.id, "talk", sc >= 80 ? 3 : sc >= 50 ? 2 : 1, sc ? `Điểm nghe chép cao nhất ${sc}/100, đã nói theo ${b.shadow} lần.` : "Bạn đã nói theo cả đoạn. Làm bước Viết lại và nhờ Claude chấm để lên 3 sao nhé.");
        };
        speak(ln[1], voice(ln[0]));
      };
      sh(); return;
    }
    body().querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = +b.dataset.t; draw(); });
  };
  draw();
}

/* ---------- Ôn tập ---------- */
function viewReview() {
  const due = dueList(), learned = allWords().filter(w => S.srs[w.id]);
  const weak = learned.slice().sort((a, b) => (S.srs[b.id].wrong - S.srs[b.id].right / 3) - (S.srs[a.id].wrong - S.srs[a.id].right / 3)).slice(0, 10);
  $("#view").innerHTML = `<section class="sec pop"><h1 style="font-size:clamp(30px,5vw,42px)">Ôn tập hôm nay</h1>
   <p class="mute">Đậu Đậu nhắc lại đúng lúc bạn sắp quên: từ nhớ chắc sẽ giãn ra 1, 2, 4, 7, 15, 30 ngày.</p>
   <div class="card row" style="justify-content:space-between;margin-top:12px"><div><b style="font-family:var(--disp);font-size:40px">${due.length}</b> <span class="mute">từ đến hạn</span></div>
    <div class="row"><button class="btn" id="rv" ${due.length ? "" : "disabled"}>Ôn bằng thẻ</button><button class="btn sun" id="rq" ${learned.length >= 4 ? "" : "disabled"}>Thử thách từ hay sai</button></div></div>
   ${!learned.length ? `<p class="mute" style="margin-top:14px">Chưa có từ nào. Học chặng đầu tiên trên Bản đồ để bắt đầu nhé!</p>` : ""}</section>
   ${learned.length ? `<section class="sec"><h2>Từ hay nhầm nhất</h2><div class="card"><table class="tbl"><tr><th>Từ</th><th>Nghĩa</th><th class="n">Đúng/Sai</th></tr>
    ${weak.map(w => `<tr><td><b class="hz" style="font-size:20px">${esc(w.hz)}</b> <span class="mute">${esc(w.py)}</span></td><td>${esc(w.vi)}</td><td class="n">${S.srs[w.id].right}/${S.srs[w.id].wrong}</td></tr>`).join("")}</table></div></section>` : ""}`;
  $("#rv").onclick = () => runCards("Ôn tập", shuffle(due).slice(0, 30), { onDone: (r, n) => finishStage("rev", "learn", r >= n * .8 ? 3 : 2, `Ôn xong ${n} từ, nhớ chắc ${r} từ.`) });
  $("#rq").onclick = () => stQuiz(null, weak.length >= 4 ? weak : learned);
}

/* ---------- Từ của tôi ---------- */
function viewMine() {
  const list = Object.values(S.mine).sort((a, b) => (b.created || 0) - (a.created || 0));
  $("#view").innerHTML = `<section class="sec pop"><h1 style="font-size:clamp(30px,5vw,42px)">Từ của tôi</h1>
   <p class="mute">Gặp từ mới khi đi làm thêm, xem phim, đọc menu? Thêm vào đây, Claude sẽ mở rộng giống các thẻ trong app.</p>
   <form class="card" id="f" style="margin-top:12px"><div class="form">
    <label>Chữ Hán<input id="fhz" class="hz" required maxlength="12" placeholder="例如：前台"></label>
    <label>Pinyin<input id="fpy" maxlength="40" placeholder="qiántái"></label>
    <label>Nghĩa<input id="fvi" maxlength="80" placeholder="quầy lễ tân"></label></div>
    <div class="row" style="margin-top:12px"><button class="btn" type="submit" id="fadd">Thêm và nhờ Claude mở rộng</button><button class="btn soft" type="button" id="fplain">Chỉ lưu</button></div>
    <small class="mute">Chỉ cần chữ Hán là đủ, Claude điền giúp phần còn lại.</small></form></section>
   <section class="sec"><h2>${list.length} từ đã lưu</h2>${list.map(w => `<div class="card mw" style="margin-bottom:10px">
     <b class="hz">${esc(w.hz)}</b><div class="grow"><b>${esc(w.py || "")}</b> · ${esc(w.vi || "")}</div>${sayBtn(w.hz, 1)}
     <button class="btn soft" data-open="${esc(w.id)}">Xem thẻ</button><button class="sbtn sm" data-del="${esc(w.id)}" aria-label="Xóa"><svg><use href="#x"/></svg></button></div>`).join("") || `<p class="mute">Chưa có từ nào.</p>`}</section>`;
  const save = (w) => { S.mine[w.id] = w; put(C.mine(), w.id, w); viewMine(); };
  $("#fplain").onclick = () => { const hz = $("#fhz").value.trim(); if (!hz) return toast("Nhập chữ Hán trước nha"); save({ id: "m" + Date.now(), hz, py: $("#fpy").value.trim(), vi: $("#fvi").value.trim(), created: Date.now() }); toast("Đã lưu " + hz); };
  $("#f").onsubmit = async e => {
    e.preventDefault(); const hz = $("#fhz").value.trim(); if (!hz) return;
    const py = $("#fpy").value.trim(), vi = $("#fvi").value.trim();
    const sample = await getSample();
    if (!sample) { $("#fplain").click(); return; }
    const b = $("#fadd"); b.disabled = true; b.textContent = "Claude đang mở rộng…";
    try {
      const r = await sample.json(`Bạn soạn thẻ từ vựng tiếng Trung (giản thể) cho sinh viên Việt Nam ngành quản lý nhà hàng khách sạn, trình độ HSK 3-4.
Từ: ${hz}${py ? "\nPinyin người học ghi: " + py : ""}${vi ? "\nNghĩa người học ghi: " + vi : ""}
Chỉ trả về JSON đúng dạng sau (mọi giải thích bằng tiếng Việt, pinyin có dấu thanh):
{"py":"pinyin","hv":"âm Hán Việt (chữ thường)","pos":"từ loại","vi":"nghĩa tiếng Việt ngắn gọn",
"syn":[["từ đồng/gần nghĩa","pinyin","nghĩa + khác biệt sắc thái"]],
"ant":[["từ trái nghĩa","pinyin","nghĩa"]],
"ctx":"1-2 câu: dùng trong ngữ cảnh nào, hay đi với từ nào",
"w":["câu ví dụ dùng trong công việc nhà hàng/khách sạn","pinyin","dịch"],
"d":["câu ví dụ đời sống hằng ngày","pinyin","dịch"],
"cf":[["từ dễ nhầm (cách đọc hoặc mặt chữ)","pinyin","nghĩa","phân biệt ngắn gọn"]]}
syn tối đa 3, ant tối đa 2 (có thể rỗng), cf 2-3 mục.`, { modelTier: "default" });
      const arr = (a, n) => Array.isArray(a) ? a.filter(x => Array.isArray(x)).slice(0, 4).map(x => x.slice(0, n).map(String)) : [];
      const s3 = a => Array.isArray(a) && a.length >= 3 ? a.slice(0, 3).map(String) : null;
      save({ id: "m" + Date.now(), hz, created: Date.now(), py: String(r.py || py), hv: String(r.hv || ""), pos: String(r.pos || ""), vi: String(r.vi || vi),
        syn: arr(r.syn, 3), ant: arr(r.ant, 3), ctx: String(r.ctx || ""), w: s3(r.w), d: s3(r.d), cf: arr(r.cf, 4) });
      toast("Đã thêm " + hz);
    } catch (err) {
      toast(err && err.code === "not_granted" ? "Chưa cho phép hỏi Claude, mình lưu tạm từ này" : "Chưa mở rộng được, mình lưu tạm từ này");
      save({ id: "m" + Date.now(), hz, py, vi, created: Date.now() });
    }
  };
  document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const w = S.mine[b.dataset.open]; runCards("Từ của tôi", [w], { onDone: () => closePlay() }); });
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
    if (b.dataset.sure) { const id = b.dataset.del; delete S.mine[id]; del(C.mine(), id); if (S.srs[id]) { delete S.srs[id]; del(C.srs(), id); } viewMine(); }
    else { b.dataset.sure = 1; b.style.background = "var(--red)"; b.style.color = "#fff"; toast("Bấm lần nữa để xóa"); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.style.background = ""; b.style.color = ""; } }, 3000); }
  });
}

/* ---------- Tiến độ ---------- */
function viewStats() {
  const days = Object.values(S.days), total = days.reduce((a, d) => a + d.sec, 0), k = dayKey();
  const g = S.profile.goal * 60, hit = days.filter(d => d.sec >= g).length;
  const cells = []; const start = addDays(k, -83);
  for (let i = 0; i < 84; i++) { const dk = addDays(start, i), s = S.days[dk] ? S.days[dk].sec : 0, p = Math.min(1, s / g); cells.push(`<i title="${dk}: ${Math.round(s / 60)} phút" style="${s ? `background:color-mix(in srgb,var(--pink) ${Math.round(25 + p * 75)}%,var(--pink3))` : ""}"></i>`); }
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(k, i - 13)), mx = Math.max(g, ...last14.map(d => S.days[d] ? S.days[d].sec : 0));
  $("#view").innerHTML = `<section class="sec pop"><h1 style="font-size:clamp(30px,5vw,42px)">Tiến độ của bạn</h1>
   <p class="mute">${mode === "cloud" ? "Đồng bộ trên mọi thiết bị khi bạn mở app bằng cùng tài khoản Claude." : "Đang lưu trên trình duyệt này. Mở app trong Claude (đã đăng nhập) để đồng bộ giữa iPad và máy tính."}</p></section>
   <div class="goalrow g4">
    <div class="card stat"><div><b>${fmtMin(total)}</b><small>tổng thời gian học</small></div></div>
    <div class="card stat"><div><b>${streak()} ngày</b><small>chuỗi hiện tại</small></div></div>
    <div class="card stat"><div><b>${learnedCount()}</b><small>từ đã học</small></div></div>
    <div class="card stat"><div><b>${masteredCount()}</b><small>từ nhớ chắc (≥ 7 ngày)</small></div></div></div>
   <section class="sec"><h2>14 ngày gần nhất</h2><div class="card bars">${last14.map(d => { const s = S.days[d] ? S.days[d].sec : 0; return `<div class="r"><span class="mute">${d.slice(8)}/${d.slice(5, 7)}</span><div class="bar"><i style="width:${s / mx * 100}%;${s >= g ? "background:var(--mint)" : ""}"></i></div><span>${Math.round(s / 60)} ph</span></div>`; }).join("")}
    <small class="mute">Thanh xanh: ngày đạt mục tiêu ${S.profile.goal} phút. Đã đạt ${hit} ngày.</small></div></section>
   <section class="sec"><h2>12 tuần chăm chỉ</h2><div class="card"><div class="heat">${cells.join("")}</div><small class="mute">Mỗi ô là một ngày, màu càng đậm học càng lâu.</small></div></section>
   <section class="sec"><h2>Các chặng đã qua</h2><div class="card scroll"><table class="tbl"><thead><tr><th>Đảo</th>${STAGES.map(s => `<th>${esc(s.n)}</th>`).join("")}<th>Nghe chép</th></tr></thead><tbody>
    ${TOPICS.map(t => `<tr><td><b>${esc(t.name)}</b></td>${STAGES.map(s => `<td>${stars(S.profile.stages[t.id + "." + s.k] || 0)}</td>`).join("")}<td class="n">${(S.profile.talk || {})[t.id] && S.profile.talk[t.id].score != null ? S.profile.talk[t.id].score + "/100" : "–"}</td></tr>`).join("")}</tbody></table></div></section>
   <section class="sec"><h2>Cài đặt mục tiêu</h2><div class="card grid2">
    <label style="font-weight:800;display:grid;gap:4px">Mục tiêu mỗi ngày<select id="goal">${[30, 60, 90, 120, 150, 180].map(m => `<option value="${m}" ${m === S.profile.goal ? "selected" : ""}>${m} phút</option>`).join("")}</select></label>
    <label style="font-weight:800;display:grid;gap:4px">Số từ đã biết từ trước (Hán ngữ 1–4…)<input id="known" type="number" min="0" max="5000" inputmode="numeric" value="${S.profile.known || 0}"></label></div></section>`;
  $("#goal").onchange = e => { S.profile.goal = +e.target.value; saveProfile(); toast("Đã đổi mục tiêu"); };
  $("#known").onchange = e => { S.profile.known = Math.max(0, Math.min(5000, +e.target.value || 0)); saveProfile(); toast("Đã cập nhật"); };
}

/* ---------- Khởi động ---------- */
(async () => {
  await initStore();
  today(); refreshTop(); route();
})();
}
