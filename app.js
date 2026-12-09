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
/* Đợt 2: đảo Ngữ pháp, đảo Ôn lại Hán ngữ 1–4, chặng Nghe hiểu và hai mini-game cho mọi đảo */
const GRAM = window.GRAMMAR || null, HN = window.HN_REVIEW || null, LISTEN = window.LISTEN || {};
const EXTRA = { listen: { k: "listen", n: "Nghe hiểu", ic: "s-listen" }, rain: { k: "rain", n: "Bắt chữ rơi", ic: "s-rain" }, tone: { k: "tone", n: "Đoán thanh điệu", ic: "s-tone" } };
const G_STAGES = [{ k: "lesson", n: "Học mẫu câu", ic: "s-learn" }, { k: "order", n: "Xếp câu", ic: "s-order" }, { k: "judge", n: "Đúng hay sai", ic: "s-judge" }, { k: "fill", n: "Điền mẫu câu", ic: "s-fill" }];
const H_STAGES = [{ k: "p1", n: "Kiểm tra 1", ic: "s-quiz" }, { k: "p2", n: "Kiểm tra 2", ic: "s-quiz" }, { k: "p3", n: "Kiểm tra 3", ic: "s-quiz" }];
const ISL = (() => {
  const a = TOPICS.map(t => ({ id: t.id, name: t.name, zh: t.zh, color: t.color, kind: "topic", t, pool: t.words,
    stages: [...STAGES, ...(LISTEN[t.id] ? [EXTRA.listen] : []), EXTRA.rain, EXTRA.tone],
    sub: `${t.words.length} từ · 1 hội thoại${LISTEN[t.id] ? " · 1 bài nghe" : ""}` }));
  if (GRAM) a.push({ id: GRAM.id, name: GRAM.name, zh: GRAM.zh, color: GRAM.color, kind: "gram", pool: GRAM.keys, stages: [...G_STAGES, EXTRA.rain, EXTRA.tone], sub: `${GRAM.points.length} mẫu câu hay dùng trong nghề` });
  if (HN) a.push({ id: HN.id, name: HN.name, zh: HN.zh, color: HN.color, kind: "hn", pool: HN.words, stages: [...H_STAGES, EXTRA.rain, EXTRA.tone], sub: `${HN.words.length} từ thông dụng · từ sai vào Ôn tập` });
  return a;
})();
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
const allWords = () => { const a = []; TOPICS.forEach(t => t.words.forEach(w => a.push({ ...w, topic: t.id }))); if (HN) HN.words.forEach(w => a.push({ ...w, topic: HN.id })); Object.values(S.mine).forEach(w => a.push({ ...w, topic: "mine" })); return a; };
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

function nextStop() { for (const t of ISL) for (const s of t.stages) if (!S.profile.stages[t.id + "." + s.k]) return t.id + "." + s.k; return ""; }
function cheer() {
  const d = today(), g = S.profile.goal * 60, due = dueList().length;
  if (d.sec >= g) return "Hôm nay bạn đạt mục tiêu rồi! Đậu Đậu tự hào lắm!";
  if (due) return `Có ${due} từ đến hạn ôn, ôn trước rồi học tiếp nha!`;
  if (!Object.keys(S.srs).length) return "Bắt đầu với chặng Học từ ở đảo Lễ tân nhé!";
  return "Đi tiếp con đường nào, mỗi chặng là một khúc xương!";
}
function viewMap() {
  const d = today(), g = S.profile.goal * 60, lv = level(), nx = nextStop();
  const xs = ["0px", "70px", "110px", "40px", "-60px", "-100px", "-30px", "60px"];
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
  ${ISL.map((t, ti) => {
    const done = t.stages.filter(s => S.profile.stages[t.id + "." + s.k]).length;
    return `<section class="isle" style="--c:${t.color}">
     <svg class="deco" style="right:16px;top:22px"><use href="#paw"/></svg><svg class="deco" style="left:14px;bottom:18px;transform:rotate(-20deg)"><use href="#bone"/></svg>
     <h2>Đảo ${ti + 1}: ${esc(t.name)}<span class="zh">${esc(t.zh)}</span>${t.kind !== "topic" ? ` <span class="newtag">Mới</span>` : ""}</h2>
     <div class="mute" style="font-weight:700">${done}/${t.stages.length} chặng · ${esc(t.sub)}</div>
     <div class="path">${t.stages.map((s, i) => {
      const st = S.profile.stages[t.id + "." + s.k] || 0, key = t.id + "." + s.k;
      return `<div class="stop${st ? " done" : ""}" style="--x:${xs[i % xs.length]}"><button data-go="${key}" aria-label="${esc(s.n)}"><svg><use href="#${s.ic}"/></svg></button>
        <span class="lb">${esc(s.n)}</span>${stars(st)}${key === nx ? `<svg class="here" aria-hidden="true"><use href="#dog"/></svg>` : ""}</div>`;
    }).join("")}</div></section>`;
  }).join("")}
  <p class="mute" style="text-align:center;margin:20px 0 30px">Đợt 3 sẽ thêm: nhập vai hội thoại với Claude, đọc hiểu đoạn văn và đề luyện HSK 4–5.</p>`;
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
  const is = ISL.find(x => x.id === tid); if (!is) return;
  if (k === "rain") return stRain(is);
  if (k === "tone") return stTone(is);
  if (is.kind === "topic") { const f = ({ learn: stLearn, write: stWrite, match: stMatch, quiz: stQuiz, talk: stTalk, listen: stListen })[k]; if (f) f(is.t); return; }
  if (is.kind === "gram") { const f = ({ lesson: stLesson, order: stOrder, judge: stJudge, fill: stFill })[k]; if (f) f(); return; }
  if (is.kind === "hn" && /^p\d$/.test(k)) stHn(+k.slice(1) - 1);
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
     ${w.syn !== undefined ? `<div class="box" style="--c:var(--mint)"><h4><i></i>Đồng nghĩa / gần nghĩa</h4>${ex(w.syn)}</div>` : ""}
     ${w.ant !== undefined ? `<div class="box" style="--c:var(--lav)"><h4><i></i>Trái nghĩa / đối lập</h4>${ex(w.ant)}</div>` : ""}
     ${w.ctx ? `<div class="box wide" style="--c:var(--sun)"><h4><i></i>Dùng khi nào?</h4>${esc(w.ctx)}</div>` : ""}
     ${w.w && w.w[0] ? `<div class="box${w.d && w.d[0] ? "" : " wide"}" style="--c:var(--pink)"><h4><i></i>Trong công việc</h4>${sent(w.w)}</div>` : ""}
     ${w.d && w.d[0] ? `<div class="box${w.w && w.w[0] ? "" : " wide"}" style="--c:var(--pink)"><h4><i></i>${w.w && w.w[0] ? "Trong đời sống" : "Câu ví dụ"}</h4>${sent(w.d)}</div>` : ""}
     ${w.cf !== undefined ? `<div class="box wide" style="--c:var(--red)"><h4><i></i>Dễ nhầm với</h4>${(w.cf || []).map(c => `<div class="cf"><b class="hz">${esc(c[0])}</b><b>${esc(c[1])}</b> · ${esc(c[2])}<div class="mute">${esc(c[3] || "")}</div></div>`).join("") || `<span class="mute">Không có</span>`}</div>` : ""}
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

/* ================= Đợt 2 ================= */
const starsBy = (r, n) => r >= n * .9 ? 3 : r >= n * .7 ? 2 : 1;
const voiceOf = who => who === "B" ? "rounded" : "airy";
const sentHtml = (hz, py, vi) => `<div class="sent">${sayBtn(hz, 1)}<div><div class="zh">${esc(hz)}</div><small>${esc(py)}</small><div>${esc(vi)}</div></div></div>`;
const nextBtn = (label = "Tiếp tục") => `<button class="btn" id="nx" style="margin-top:10px;width:100%">${label}</button>`;

/* Nghe hiểu (4 đảo cũ) */
function stListen(t) {
  const L = LISTEN[t.id]; if (!L) return;
  const ans = L.qs.map(() => -1); let sent = false, playId = 0;
  openPlay("Nghe hiểu · " + L.title);
  async function playAll() {
    const id = ++playId;
    for (let k = 0; k < L.lines.length; k++) {
      if ($("#play").hidden || id !== playId) return;
      body().querySelectorAll(".ln").forEach((el, j) => el.classList.toggle("on", j === k));
      const ok = await speak(L.lines[k][1], voiceOf(L.lines[k][0])); if (!ok) return;
      await new Promise(r => setTimeout(r, 450));
    }
    body().querySelectorAll(".ln").forEach(el => el.classList.remove("on"));
  }
  const who = w => w === "A" ? "Lễ tân" : w === "B" ? "Khách" : "Loa";
  const draw = () => {
    const nAns = ans.filter(x => x >= 0).length, right = L.qs.filter((q, i) => ans[i] === q.a).length;
    setBar(sent ? 1 : nAns / L.qs.length * .9);
    body().innerHTML = `<p class="mute" style="margin:0 0 10px">${esc(L.scene)}</p>
     <div class="card row" style="justify-content:space-between"><div class="row"><button class="btn" id="pa"><svg class="ic" style="vertical-align:-5px"><use href="#spk"/></svg> Nghe cả đoạn</button>
      <div class="seg"><button data-r="0.8" aria-pressed="${rate === 0.8}">Chậm</button><button data-r="1" aria-pressed="${rate === 1}">Bình thường</button></div></div>
      <span class="mute">Nghe 2–3 lần rồi trả lời nhé</span></div>
     ${sent ? `<div class="card pop" style="margin-top:14px;text-align:center"><b style="font-family:var(--disp);font-size:34px">${right}/${L.qs.length}</b><div class="mute">câu đúng</div></div>` : ""}
     <div class="lq">${L.qs.map((q, i) => `<div class="card"><p class="q" style="margin:0 0 10px">${i + 1}. ${esc(q.q)}</p><div class="opts">${q.o.map((o, j) => {
       const cls = sent ? (j === q.a ? " right" : j === ans[i] ? " wrong" : "") : (j === ans[i] ? " sel" : "");
       return `<button class="opt${cls}" data-q="${i}" data-o="${j}" ${sent ? "disabled" : ""}>${esc(o)}</button>`; }).join("")}</div></div>`).join("")}</div>
     ${sent ? `<h3 style="margin:18px 0 6px">Lời thoại</h3><div class="lines">${L.lines.map(l => `<div class="ln ${l[0] === "B" ? "B" : ""}"><span class="who">${who(l[0])}</span><div class="msg"><div class="row">${sayBtn(l[1], 1)}<span class="zh">${esc(l[1])}</span></div><small>${esc(l[2])}</small><div>${esc(l[3])}</div></div></div>`).join("")}</div>
       <button class="btn mint" id="fin" style="width:100%">Hoàn thành chặng</button>`
      : `<button class="btn mint" id="sub" style="width:100%;margin-top:14px" ${nAns === L.qs.length ? "" : "disabled"}>Nộp bài (${nAns}/${L.qs.length})</button>
       `}`;
    $("#pa").onclick = playAll;
    body().querySelectorAll("[data-r]").forEach(b => b.onclick = () => { rate = +b.dataset.r; body().querySelectorAll("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    body().querySelectorAll("[data-q]").forEach(b => b.onclick = () => { ans[+b.dataset.q] = +b.dataset.o; const y = $("#play").scrollTop; draw(); $("#play").scrollTop = y; });
    const sub = $("#sub"); if (sub) sub.onclick = () => { sent = true; addXp(right * 3); draw(); $("#play").scrollTop = 0; };
    const fin = $("#fin"); if (fin) fin.onclick = () => finishStage(t.id, "listen", right === L.qs.length ? 3 : right >= L.qs.length - 1 ? 2 : 1, `Bạn trả lời đúng ${right}/${L.qs.length} câu nghe hiểu.`);
  };
  draw(); setTimeout(playAll, 400);
}

/* Bắt chữ rơi: gõ pinyin không dấu để bắn chữ */
const normPy = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/v/g, "u").replace(/[^a-z]/g, "");
function stRain(is) {
  const pool = is.pool.filter(w => w.hz && normPy(w.py));
  let raf = 0, last = 0, drops = [], hearts = 3, score = 0, hits = 0, level = 1, spawnIn = 0, running = false, missed = [], lane = 0;
  openPlay("Bắt chữ rơi · " + is.name, `<span class="hearts" id="hearts"></span>`);
  const stop = () => { running = false; cancelAnimationFrame(raf); if (window.visualViewport) visualViewport.removeEventListener("resize", fit); };
  onClose = stop;
  const drawHearts = () => { const h = $("#hearts"); if (h) h.innerHTML = [0, 1, 2].map(k => `<svg class="${k < hearts ? "" : "off"}"><use href="#heart"/></svg>`).join(""); };
  const fit = () => { const f = $("#rf"); if (!f) return; const vv = window.visualViewport, top = f.getBoundingClientRect().top; const avail = (vv ? vv.height + vv.offsetTop : innerHeight) - top - 12; f.style.height = Math.max(220, Math.min(480, avail)) + "px"; };
  drawHearts();
  body().innerHTML = `<div class="card pop" style="text-align:center"><svg style="width:110px;height:104px"><use href="#dog"/></svg>
    <h2 style="font-size:28px;margin:6px 0">Bắt chữ rơi</h2>
    <p>Chữ Hán rơi từ trên xuống. Gõ <b>pinyin không dấu</b> của chữ đó (ví dụ 预订 → <b>yuding</b>, ü gõ <b>u</b> hoặc <b>v</b>) để bắn trước khi chữ chạm đáy.</p>
    <p class="mute">Có 3 tim. Mỗi 6 chữ trúng lên một cấp, chữ rơi nhanh hơn. Trúng 36 chữ là thắng!</p>
    <button class="btn" id="go" style="min-width:200px">Bắt đầu</button></div>`;
  const end = win => {
    stop(); const st = hits >= 24 ? 3 : hits >= 12 ? 2 : 1;
    finishStage(is.id, "rain", st, `${win ? "Thắng rồi! " : ""}Bắn trúng ${hits} chữ, đạt cấp ${level}, ${score} điểm.${missed.length ? " Chữ bị lọt: " + [...new Set(missed.map(w => `${w.hz} (${w.py})`))].join(", ") + "." : ""}`);
  };
  const spawn = () => {
    const on = new Set(drops.map(d => d.w.hz)), cand = pool.filter(w => !on.has(w.hz)); if (!cand.length) return;
    const w = cand[Math.floor(Math.random() * cand.length)], el = document.createElement("div");
    const lanes = [14, 34, 52, 70, 86]; lane = (lane + 1 + Math.floor(Math.random() * 3)) % lanes.length;
    el.className = "drop hz"; el.textContent = w.hz; el.style.left = lanes[lane] + "%";
    $("#rf").appendChild(el); drops.push({ w, el, y: -50, n: normPy(w.py) });
  };
  const loop = ts => {
    if (!running) return;
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (!document.hidden) {
      const f = $("#rf"); if (!f) return stop(); const H = f.clientHeight;
      spawnIn -= dt; if (spawnIn <= 0) { spawn(); spawnIn = Math.max(1.1, 3.1 - level * .25); }
      const v = (H / 400) * (26 + level * 9);
      for (const d of drops.slice()) {
        d.y += v * dt; d.el.style.transform = `translate(-50%,${d.y}px)`;
        if (d.y > H - 46) {
          drops = drops.filter(x => x !== d); d.el.classList.add("lost"); d.el.textContent = d.w.hz + " · " + d.w.py; setTimeout(() => d.el.remove(), 900);
          hearts--; missed.push(d.w); drawHearts(); f.classList.remove("hurt"); void f.offsetWidth; f.classList.add("hurt");
          if (hearts <= 0) return end(false);
        }
      }
    }
    raf = requestAnimationFrame(loop);
  };
  $("#go").onclick = () => {
    body().innerHTML = `<div class="row rainhud"><span class="chip">Cấp <b id="lv">1</b></span><span class="chip">Điểm <b id="sc">0</b></span><span class="chip">Trúng <b id="ht">0</b>/36</span></div>
     <input id="rin" class="rin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Gõ pinyin không dấu…" aria-label="Gõ pinyin">
     <div class="rainf" id="rf" aria-hidden="true"></div>`;
    const inp = $("#rin");
    inp.oninput = () => {
      const v = normPy(inp.value); if (!v) return;
      const hit = drops.filter(d => d.n === v).sort((a, b) => b.y - a.y)[0]; if (!hit) return;
      drops = drops.filter(d => d !== hit); hit.el.classList.add("hit"); hit.el.textContent = hit.w.hz + " · " + hit.w.py; setTimeout(() => hit.el.remove(), 450);
      hits++; score += 10 * level; inp.value = "";
      if (hits % 6 === 0 && level < 9) { level++; toast("Lên cấp " + level + "! Chữ rơi nhanh hơn"); }
      $("#lv").textContent = level; $("#sc").textContent = score; $("#ht").textContent = hits;
      if (hits >= 36) end(true);
    };
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (inp.value) { inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake"); inp.value = ""; } } };
    fit(); if (window.visualViewport) visualViewport.addEventListener("resize", fit);
    inp.focus(); running = true; last = 0; spawnIn = 0; raf = requestAnimationFrame(loop);
  };
}

/* Đoán thanh điệu */
const TONED = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", v: "ǖǘǚǜ" };
const SYL = /^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:iang|iong|uang|ueng|uai|uan|van|ian|iao|ing|ang|eng|ong|ai|ei|ao|ou|an|en|er|ia|ie|in|iu|ua|uo|ui|un|ue|ve|vn|a|o|e|i|u|v)$/;
function toneSeq(py) { // pinyin có dấu → mảng thanh điệu từng âm tiết (0 = thanh nhẹ)
  const out = [];
  for (const tok of String(py).toLowerCase().replace(/ü/g, "v").split(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/).filter(Boolean)) {
    const base = [], tone = [];
    for (const ch of tok) { let b = ch, t = 0; for (const v in TONED) { const i = TONED[v].indexOf(ch); if (i >= 0) { b = v; t = i + 1; } } base.push(b); tone.push(t); }
    const s = base.join(""), n = s.length, best = Array(n + 1).fill(null); best[0] = [];
    for (let i = 0; i < n; i++) if (best[i] && !(i > 0 && "aoe".includes(s[i]))) for (let j = i + 1; j <= Math.min(n, i + 6); j++)
      if (SYL.test(s.slice(i, j)) && (!best[j] || best[j].length > best[i].length + 1)) best[j] = best[i].concat([[i, j]]);
    if (!best[n]) return null;
    best[n].forEach(([a, b]) => out.push(Math.max(...tone.slice(a, b))));
  }
  return out;
}
const CONTOUR = { 1: "M4 8H26", 2: "M4 22L26 7", 3: "M4 12Q11 27 17 25T26 7", 4: "M4 6L26 24", 0: "" };
const toneHtml = seq => seq.map(n => `<span class="tn"><svg viewBox="0 0 30 30" aria-hidden="true">${n ? `<path d="${CONTOUR[n]}"/>` : `<circle cx="15" cy="16" r="4"/>`}</svg><b>${n ? "Thanh " + n : "Nhẹ"}</b></span>`).join("");
function stTone(is) {
  const hanLen = s => [...s].filter(c => /\p{Script=Han}/u.test(c)).length;
  const pool = is.pool.map(w => ({ w, t: toneSeq(w.py) })).filter(x => x.t && x.t.length === hanLen(x.w.hz) && x.t.length <= 4);
  if (!pool.length) { openPlay("Đoán thanh điệu"); body().innerHTML = `<div class="card">Đảo này chưa có từ phù hợp.</div>`; return; }
  let qs = []; while (qs.length < 10) qs = qs.concat(shuffle(pool)); qs = qs.slice(0, 10);
  let i = 0, right = 0;
  openPlay("Đoán thanh điệu · " + is.name);
  const draw = () => {
    if (i >= qs.length) return finishStage(is.id, "tone", starsBy(right, qs.length), `Bạn nghe đúng thanh điệu ${right}/${qs.length} từ.`);
    setBar(i / qs.length);
    const { w, t } = qs[i], key = t.join("-"), set = new Set([key]); let g = 0;
    const heard = s => s.map((n, k) => n === 3 && s[k + 1] === 3 ? 2 : n).join("-"); // 3+3 nghe như 2+3: không cho hai đáp án nghe giống nhau
    const used = new Set([heard(t)]);
    while (set.size < 4 && g++ < 120) {
      const c = t.slice(), times = c.length > 1 && Math.random() < .35 ? 2 : 1;
      for (let k = 0; k < times; k++) { const p = Math.floor(Math.random() * c.length); const opts = [1, 2, 3, 4].filter(x => x !== c[p]); c[p] = opts[Math.floor(Math.random() * opts.length)]; }
      if (used.has(heard(c))) continue;
      used.add(heard(c)); set.add(c.join("-"));
    }
    const opts = shuffle([...set]);
    body().innerHTML = `<p class="mute" style="font-weight:800">Câu ${i + 1}/${qs.length}</p>
     <div class="card" style="text-align:center"><p class="q" style="margin:0">Nghe rồi chọn đúng tổ hợp thanh điệu</p>
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="pl"><svg class="ic" style="vertical-align:-5px"><use href="#spk"/></svg> Nghe lại</button><button class="btn soft" id="sl">Nghe chậm</button></div>
      <p class="mute" style="margin:10px 0 0">${t.length} âm tiết</p></div>
     <div class="opts" style="margin-top:14px">${opts.map(o => `<button class="opt tone" data-o="${o}" aria-label="${o.split("-").map(n => n === "0" ? "thanh nhẹ" : "thanh " + n).join(", ")}">${toneHtml(o.split("-").map(Number))}</button>`).join("")}</div><div id="fb"></div>`;
    $("#pl").onclick = () => speak(w.hz); $("#sl").onclick = () => { const r = rate; rate = .7; speak(w.hz).finally(() => { rate = r; }); };
    speak(w.hz);
    body().querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (body().querySelector(".opt.right")) return;
      const ok = b.dataset.o === key;
      body().querySelectorAll(".opt").forEach(x => { if (x.dataset.o === key) x.classList.add("right"); });
      if (ok) { right++; addXp(3); } else b.classList.add("wrong", "shake");
      const s33 = t.some((n, k) => n === 3 && t[k + 1] === 3);
      $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"} pop"><div class="row">${sayBtn(w.hz, 1)}<b class="hz" style="font-size:26px">${esc(w.hz)}</b><b class="py" style="font-size:20px">${esc(w.py)}</b> · ${esc(w.vi)}</div>
        ${s33 ? `<div style="margin-top:6px">Mẹo: hai thanh 3 đứng liền nhau thì thanh 3 đầu đọc gần như thanh 2.</div>` : ""}${nextBtn()}</div>`;
      $("#nx").onclick = () => { i++; draw(); $("#play").scrollTop = 0; }; $("#nx").focus();
    });
  };
  draw();
}

/* Đảo Ngữ pháp */
const gramItems = kind => { const a = []; (GRAM ? GRAM.points : []).forEach(p => (p[kind] || []).forEach(x => a.push({ p, x }))); return a; };
function stLesson() {
  const P = GRAM.points; let i = 0;
  openPlay("Học mẫu câu · Ngữ pháp HSK 3–4");
  const draw = () => {
    const p = P[i]; setBar(i / P.length);
    body().innerHTML = `<div class="wlist" role="toolbar" aria-label="Chọn mẫu câu">${P.map((x, k) => `<button aria-pressed="${k === i}" data-i="${k}">${esc(x.pat)}</button>`).join("")}</div>
     <div class="card gp pop" style="margin-top:8px"><div class="row" style="justify-content:space-between;align-items:flex-start"><h2 style="font-size:28px">${i + 1}. ${esc(p.name)}</h2><span class="gpat hz">${esc(p.pat)}</span></div>
      <p style="margin:10px 0">${esc(p.vi)}</p>
      <div class="fx"><b>Công thức</b><div>${esc(p.f)}</div></div>
      <h4>Ví dụ trong nhà hàng – khách sạn</h4><div class="exs">${p.ex.map(e => sentHtml(e[0], e[1], e[2])).join("")}</div>
      <h4>Lỗi sinh viên Việt hay mắc</h4><ul class="errs">${p.err.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>
     <div class="row" style="justify-content:center;margin-top:16px"><button class="btn soft" id="pv" ${i ? "" : "disabled"}>Mẫu trước</button><button class="btn" id="nx">${i < P.length - 1 ? "Mẫu tiếp theo" : "Hoàn thành"}</button></div>`;
    body().querySelectorAll("[data-i]").forEach(b => b.onclick = () => { i = +b.dataset.i; draw(); });
    $("#pv").onclick = () => { i--; draw(); $("#play").scrollTop = 0; };
    $("#nx").onclick = () => { if (i < P.length - 1) { i++; addXp(1); draw(); $("#play").scrollTop = 0; } else finishStage(GRAM.id, "lesson", 3, `Bạn đã xem hết ${P.length} mẫu câu. Sang chặng Xếp câu để luyện nhé!`); };
    const cur = body().querySelector('.wlist [aria-pressed="true"]'); if (cur) cur.scrollIntoView({ block: "nearest", inline: "center" });
  };
  draw();
}
function stOrder() {
  const items = pick(gramItems("order"), 8); let i = 0, right = 0;
  openPlay("Xếp câu · Ngữ pháp");
  const next = () => {
    if (i >= items.length) return finishStage(GRAM.id, "order", right >= 7 ? 3 : right >= 5 ? 2 : 1, `Xếp đúng ngay lần đầu ${right}/${items.length} câu.`);
    setBar(i / items.length);
    const { p, x } = items[i], goal = x.t.join(""), toks = x.t.map((s, k) => ({ s, k }));
    let bank = shuffle(toks), g = 0; while (bank.map(o => o.s).join("") === goal && g++ < 10) bank = shuffle(toks);
    let ans = [], miss = 0, done = false;
    const okNow = () => { const j = ans.map(o => o.s).join(""); return j === goal || (x.alt || []).includes(j); };
    const move = (k, toAns, idx) => {
      if (done || k == null) return render();
      const o = toks[k]; ans = ans.filter(z => z !== o); bank = bank.filter(z => z !== o);
      if (toAns) { if (idx < 0 || idx > ans.length) ans.push(o); else ans.splice(idx, 0, o); } else bank.push(o);
      render();
    };
    const tok = o => `<button class="tok hz" data-k="${o.k}">${esc(o.s)}</button>`;
    const render = () => {
      body().innerHTML = `<p class="mute" style="font-weight:800">Câu ${i + 1}/${items.length} · Mẫu <span class="hz">${esc(p.pat)}</span></p>
       <div class="q">Xếp thành câu: “${esc(x.vi)}”</div>
       <div class="ans${done ? " ok" : ""}" id="ans">${ans.map(tok).join("") || `<span class="mute ph">Chạm hoặc kéo các mảnh xuống đây</span>`}</div>
       <div class="bank" id="bank">${bank.map(tok).join("")}</div>
       <div class="row" style="justify-content:center;margin-top:14px"><button class="btn soft" id="clr" ${done || !ans.length ? "disabled" : ""}>Làm lại</button><button class="btn" id="chk" ${ans.length === toks.length && !done ? "" : "disabled"}>Kiểm tra</button></div><div id="fb"></div>`;
      bindToks(move);
      $("#clr").onclick = () => { bank = bank.concat(ans); ans = []; render(); };
      $("#chk").onclick = () => {
        if (okNow()) {
          done = true; if (!miss) { right++; addXp(5); } else addXp(2); render(); speak(x.hz);
          $("#fb").innerHTML = `<div class="fb good pop">${sentHtml(x.hz, x.py, x.vi)}${nextBtn()}</div>`;
          $("#nx").onclick = () => { i++; next(); $("#play").scrollTop = 0; }; $("#nx").focus(); return;
        }
        miss++; const a = $("#ans"); a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake");
        if (miss < 2) { $("#fb").innerHTML = `<div class="fb bad pop">Chưa đúng. Gợi ý: câu bắt đầu bằng “<span class="hz">${esc(x.t[0])}</span>”. Công thức: ${esc(p.f)}</div>`; return; }
        done = true; ans = toks.slice(); bank = []; render();
        $("#fb").innerHTML = `<div class="fb bad pop"><b>Đáp án:</b>${sentHtml(x.hz, x.py, x.vi)}${nextBtn()}</div>`;
        $("#nx").onclick = () => { i++; next(); $("#play").scrollTop = 0; };
      };
    };
    render();
  };
  next();
}
function bindToks(move) { // chạm để chuyển mảnh; kéo-thả để chèn đúng vị trí (chuột, ngón tay, Apple Pencil)
  body().querySelectorAll(".tok").forEach(el => {
    let sx = 0, sy = 0, drag = false, ghost = null, down = false;
    el.onpointerdown = e => { if (e.button > 0) return; down = true; sx = e.clientX; sy = e.clientY; drag = false; try { el.setPointerCapture(e.pointerId); } catch (_) { } };
    el.onpointermove = e => {
      if (!down) return;
      if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { drag = true; ghost = el.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); el.classList.add("lift"); }
      if (drag) { ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; }
    };
    el.onpointerup = e => {
      if (!down) return; down = false;
      const k = +el.dataset.k, inAns = !!el.closest("#ans");
      if (!drag) return move(k, !inAns, -1);
      ghost.remove(); el.classList.remove("lift");
      const x = e.clientX, y = e.clientY, inside = r => x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10;
      const ansEl = $("#ans");
      if (inside(ansEl.getBoundingClientRect())) {
        const others = [...ansEl.querySelectorAll(".tok")].filter(t => t !== el); let idx = others.length;
        for (let n = 0; n < others.length; n++) { const b = others[n].getBoundingClientRect(); if (y < b.top || (y <= b.bottom && x < b.left + b.width / 2)) { idx = n; break; } }
        move(k, true, idx);
      } else if (inside($("#bank").getBoundingClientRect())) move(k, false, -1);
      else move(null);
    };
    el.onpointercancel = () => { down = false; if (ghost) ghost.remove(); el.classList.remove("lift"); drag = false; };
    el.onclick = e => { if (e.detail === 0) move(+el.dataset.k, !el.closest("#ans"), -1); }; // bàn phím
  });
}
function stJudge() {
  const items = pick(gramItems("tf"), 10); let i = 0, right = 0;
  openPlay("Đúng hay sai · Ngữ pháp");
  const draw = () => {
    if (i >= items.length) return finishStage(GRAM.id, "judge", starsBy(right, items.length), `Bạn đoán đúng ${right}/${items.length} câu.`);
    setBar(i / items.length);
    const { p, x } = items[i];
    body().innerHTML = `<p class="mute" style="font-weight:800">Câu ${i + 1}/${items.length} · Mẫu <span class="hz">${esc(p.pat)}</span></p>
     <div class="card" style="text-align:center"><p class="q" style="margin:0 0 8px">Câu này đúng hay sai ngữ pháp?</p><div class="hz" style="font-size:clamp(24px,5vw,32px)">${esc(x[0])}</div></div>
     <div class="tf"><button class="opt" data-v="1">✓ Đúng</button><button class="opt" data-v="0">✗ Sai</button></div><div id="fb"></div>`;
    body().querySelectorAll(".tf .opt").forEach(b => b.onclick = () => {
      if (body().querySelector(".opt.right")) return;
      const ok = (b.dataset.v === "1") === x[1];
      body().querySelectorAll(".tf .opt").forEach(z => { if ((z.dataset.v === "1") === x[1]) z.classList.add("right"); });
      if (ok) { right++; addXp(4); } else b.classList.add("wrong", "shake");
      $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"} pop"><div class="row">${x[1] ? sayBtn(x[0], 1) : ""}<b>${ok ? "Chính xác!" : "Chưa đúng."}</b></div><div style="margin-top:6px">${esc(x[2])}</div>${nextBtn()}</div>`;
      $("#nx").onclick = () => { i++; draw(); $("#play").scrollTop = 0; }; $("#nx").focus();
    });
  };
  draw();
}
function stFill() {
  const items = pick(gramItems("fill"), 10); let i = 0, right = 0;
  openPlay("Điền mẫu câu · Ngữ pháp");
  const draw = () => {
    if (i >= items.length) return finishStage(GRAM.id, "fill", starsBy(right, items.length), `Bạn điền đúng ${right}/${items.length} câu.`);
    setBar(i / items.length);
    const { p, x } = items[i], full = x.s.replace("＿＿", x.a).replace(/（[^）]*）/g, "");
    body().innerHTML = `<p class="mute" style="font-weight:800">Câu ${i + 1}/${items.length} · Mẫu <span class="hz">${esc(p.pat)}</span></p>
     <div class="card"><div class="hz" style="font-size:clamp(22px,4.6vw,30px)">${esc(x.s).replace("＿＿", `<span class="blank">＿＿</span>`)}</div><div class="mute" style="margin-top:6px">${esc(x.vi)}</div></div>
     <div class="opts g2" style="margin-top:14px">${shuffle(x.o).map(o => `<button class="opt hz" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="fb"></div>`;
    body().querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (body().querySelector(".opt.right")) return;
      const ok = b.dataset.o === x.a;
      body().querySelectorAll(".opt").forEach(z => { if (z.dataset.o === x.a) z.classList.add("right"); });
      if (ok) { right++; addXp(4); } else b.classList.add("wrong", "shake");
      speak(full);
      $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"} pop">${sentHtml(full, x.py, x.vi)}<div class="mute" style="margin-top:6px">Công thức: ${esc(p.f)}</div>${nextBtn()}</div>`;
      $("#nx").onclick = () => { i++; draw(); $("#play").scrollTop = 0; }; $("#nx").focus();
    });
  };
  draw();
}

/* Đảo Ôn lại Hán ngữ 1–4: kiểm tra nhanh, sai → Ôn tập, đúng → cộng “từ đã biết” */
function stHn(part) {
  const all = HN.words, words = shuffle(all.slice(part * 20, part * 20 + 20)); let i = 0, right = 0, wrong = 0, added = 0;
  openPlay(`Kiểm tra ${part + 1} · Ôn lại Hán ngữ 1–4`);
  const known = () => (S.profile.hnKnown = Array.isArray(S.profile.hnKnown) ? S.profile.hnKnown : []);
  const onRight = w => {
    if (S.srs[w.id]) { grade(w.id, 2); return; } // từ đang ôn: đúng thì giãn lịch ôn
    if (!known().includes(w.id)) { known().push(w.id); S.profile.known = (S.profile.known || 0) + 1; added++; saveProfile(); }
  };
  const onWrong = w => {
    const k = known().indexOf(w.id); if (k >= 0) { known().splice(k, 1); S.profile.known = Math.max(0, (S.profile.known || 0) - 1); saveProfile(); }
    grade(w.id, 0);
  };
  const draw = () => {
    if (i >= words.length) return finishStage(HN.id, "p" + (part + 1), right >= 18 ? 3 : right >= 14 ? 2 : 1, `Đúng ${right}/${words.length}. ${wrong ? wrong + " từ sai đã vào Ôn tập. " : ""}${added ? "+" + added + " từ vào “từ đã biết”." : ""}`);
    setBar(i / words.length);
    const w = words[i], opts = shuffle([w.vi, ...pick(all.filter(x => x.id !== w.id), 3).map(x => x.vi)]);
    body().innerHTML = `<p class="mute" style="font-weight:800">Từ ${i + 1}/${words.length}</p>
     <div class="card" style="text-align:center"><div class="big" style="font-size:clamp(56px,14vw,92px)">${esc(w.hz)}</div><div class="row" style="justify-content:center">${sayBtn(w.hz)}<span class="mute">Từ này nghĩa là gì?</span></div></div>
     <div class="opts" style="margin-top:14px">${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}<button class="opt idk" data-o="">Mình không nhớ từ này</button></div><div id="fb"></div>`;
    body().querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (body().querySelector(".opt.right")) return;
      const ok = b.dataset.o === w.vi;
      body().querySelectorAll(".opt").forEach(z => { if (z.dataset.o === w.vi) z.classList.add("right"); });
      if (ok) { right++; addXp(2); onRight(w); } else { wrong++; if (b.dataset.o) b.classList.add("wrong", "shake"); onWrong(w); }
      speak(w.hz);
      $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"} pop"><div class="row">${sayBtn(w.hz, 1)}<b class="hz" style="font-size:24px">${esc(w.hz)}</b><b>${esc(w.py)}</b><span class="hv">${esc(w.hv)}</span> · ${esc(w.vi)}</div>
        ${w.d ? `<div style="margin-top:8px">${sentHtml(w.d[0], w.d[1], w.d[2])}</div>` : ""}
        ${w.cf && w.cf[0] ? `<div style="margin-top:6px">Dễ nhầm: <b class="hz">${esc(w.cf[0][0])}</b> (${esc(w.cf[0][1])}) – ${esc(w.cf[0][3])}</div>` : ""}
        ${ok ? "" : `<div class="mute" style="margin-top:6px">Đã thêm vào Ôn tập hôm nay.</div>`}${nextBtn()}</div>`;
      $("#nx").onclick = () => { i++; draw(); $("#play").scrollTop = 0; }; $("#nx").focus();
    });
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
   <section class="sec"><h2>Các chặng đã qua</h2><div class="grid2">${ISL.map(t => {
     const done = t.stages.filter(s => S.profile.stages[t.id + "." + s.k]).length, tk = (S.profile.talk || {})[t.id];
     return `<div class="card" style="border-top:8px solid ${t.color}"><div class="row" style="justify-content:space-between"><b>${esc(t.name)}</b><span class="mute">${done}/${t.stages.length}</span></div>
      <div class="stg">${t.stages.map(s => `<div class="r"><span>${esc(s.n)}</span>${stars(S.profile.stages[t.id + "." + s.k] || 0)}</div>`).join("")}</div>
      ${t.kind === "topic" ? `<small class="mute">Nghe chép cao nhất: <b>${tk && tk.score != null ? tk.score + "/100" : "–"}</b></small>` : ""}
      ${t.kind === "hn" ? `<small class="mute">Từ đã biết qua bài kiểm tra: <b>${(S.profile.hnKnown || []).length}/${HN.words.length}</b></small>` : ""}</div>`;
   }).join("")}</div></section>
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
