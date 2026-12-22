"use strict";
(() => {
const $ = (s, r = document) => r.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KIND = { film: "فيلم", series: "مسلسل", anime: "أنمي" }, KINDS = { film: "أفلام", series: "مسلسلات", anime: "أنمي" };
const SRC = { commons: "ويكيميديا كومنز", archive: "أرشيف الإنترنت", youtube: "يوتيوب (قناة رسمية)" };
const LN = new Intl.DisplayNames(["ar"], { type: "language" });
const lang = c => { try { return LN.of(c) || c } catch { return c } };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("fc:" + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem("fc:" + k, JSON.stringify(v)) } catch {} } };
let IDX = [], BY = new Map(), FS, STATUS = {}, stop = () => {};
const name = w => w.ar || w.en || w.orig || "بدون اسم";
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + " " + r.status); return r.json() };
const shard = id => { let h = 0; for (const c of id) h = (h * 31 + c.codePointAt(0)) % 65521; return (h % 256).toString(16).padStart(2, "0") };
const mins = m => !m ? "" : m < 60 ? m + " د" : Math.floor(m / 60) + " س" + (m % 60 ? " " + m % 60 + " د" : "");
const thumb = u => u || "";

function card(w, wide) {
  const s = w.s || [], ar = s.includes("ar"), arA = (w.lang || []).includes("ar");
  const fit = !wide && w.src !== "youtube" && /thumb\.wikimedia|services\/img/.test(w.thumb || "");
  return `<a class="card" href="#/w/${encodeURIComponent(w.id)}"><div class="pic"><span class="ph"><bdi>${esc(name(w))}</bdi></span>${w.thumb ? `<img loading="lazy" decoding="async" alt="" src="${esc(w.thumb)}"${fit && w.src === "archive" ? ' class="fit"' : ""} onerror="this.remove()">` : ""}${ar ? `<span class="tag ar">${w.ai ? "ترجمة عربية آلية" : "ترجمة عربية"}</span>` : arA ? '<span class="tag ar">عربي</span>' : ""}${w.n ? `<span class="tag n">${w.n} ${w.n > 10 ? "حلقة" : "حلقات"}</span>` : ""}</div><b><bdi>${esc(name(w))}</bdi></b><small>${[w.y || "", KIND[w.t], (w.g || []).find(g => g !== "صامت" && g !== "قصير") || ""].filter(Boolean).map(esc).join("، ")}</small></a>`;
}
const row = (t, list, href, wide) => list.length < 3 ? "" : `<section class="sec"><header><h2>${esc(t)}</h2>${href ? `<a href="${href}">عرض الكل</a>` : ""}</header><div class="row${wide ? " wide" : ""}">${list.slice(0, 18).map(w => card(w, wide)).join("")}</div></section>`;
const has = (w, g) => (w.g || []).includes(g);

// أعمال موجودة بالبحث، بس ما تناسب الواجهة والاقتراحات
const QUIET = new Set(["Q220394"]); let FR; const front = () => FR ||= IDX.filter(w => !QUIET.has(w.id));
function home() {
  const IDX = front();
  const good = IDX.filter(w => w.src !== "youtube" && w.min >= 5), feat = ["bl-spritefright", "Q496266", "Q927919"].map(i => BY.get(i)).filter(Boolean);
  const pool = good.filter(w => (w.s || []).includes("ar") && w.thumb), h = (feat.length ? feat : pool)[new Date().getDate() % Math.max(1, (feat.length || pool.length))] || IDX[0];
  const hist = Object.entries(store.get("pos", {})).sort((a, b) => b[1].at - a[1].at).map(e => BY.get(e[0])).filter(Boolean);
  const big = u => (u || "").replace(/width=330/, "width=1280").replace(/\/\d+px-/, "/1280px-");
  const fresh = [...IDX].filter(w => w.add).sort((a, b) => b.add.localeCompare(a.add));
  app.innerHTML = `<section class="hero">${h.thumb ? `<img src="${esc(big(h.thumb))}" alt="" onerror="this.onerror=null;this.src='${esc(h.thumb)}'">` : ""}<div><h1><bdi>${esc(name(h))}</bdi></h1><p id="hs">${[KIND[h.t], h.y, (h.g || []).slice(0, 3).join(" و")].filter(Boolean).join("، ")}</p><div class="acts"><a class="btn p" href="#/w/${esc(h.id)}">شاهد الآن</a><a class="btn" href="#/browse?sub=ar">كل المترجم للعربي</a></div></div></section>`
    + (hist.length ? row("كمّل مشاهدتك", hist.concat(hist.length < 3 ? [] : []), "", true) || `<section class="sec"><header><h2>كمّل مشاهدتك</h2></header><div class="row wide">${hist.map(w => card(w, true)).join("")}</div></section>` : "")
    + row("وصل حديثاً", fresh, "#/new", true)
    + row("مترجم للعربي", IDX.filter(w => (w.s || []).includes("ar")), "#/browse?sub=ar")
    + row("أفلام طويلة", IDX.filter(w => w.t === "film" && w.min >= 60), "#/browse?t=film&len=long")
    + row("أنمي", IDX.filter(w => w.t === "anime" && w.src === "youtube"), "#/browse?t=anime", true)
    + `<section class="sec"><header><h2>اختر على مزاجك</h2></header><div class="chips">${genres().map(g => `<a href="#/browse?g=${encodeURIComponent(g)}">${g}</a>`).join("")}</div></section>`
    + row("مسلسلات", IDX.filter(w => w.t === "series"), "#/browse?t=series", true)
    + row("كوميدي", good.filter(w => has(w, "كوميدي")), "#/browse?g=كوميدي") + row("رعب", good.filter(w => has(w, "رعب")), "#/browse?g=رعب")
    + row("للأطفال", IDX.filter(w => has(w, "أطفال")), "#/browse?g=أطفال") + row("وثائقي", IDX.filter(w => has(w, "وثائقي")), "#/browse?g=وثائقي") + row("خيال علمي وفانتازيا", good.filter(w => has(w, "خيال علمي") || has(w, "فانتازيا")), "#/browse?g=خيال علمي");
}
const count = f => { const m = new Map(); for (const w of IDX) for (const x of f(w) || []) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]) };
const genres = () => count(w => w.g).filter(x => x[1] > 4).map(x => x[0]);
const DEC = w => w.y ? Math.floor(w.y / 10) * 10 : 0;

function browse(p, title) {
  const f = Object.fromEntries(p), q = f.q || "";
  let L = q ? FS.query(q) : [...IDX];
  L = L.filter(w => (!f.t || w.t === f.t) && (!f.g || has(w, f.g)) && (!f.y || DEC(w) == f.y) && (!f.c || (w.c || []).includes(f.c)) && (!f.src || w.src === f.src)
    && (!f.l || (f.l === "0" ? has(w, "صامت") : (w.lang || []).includes(f.l))) && (!f.sub || (f.sub === "any" ? (w.s || []).length : (w.s || []).includes(f.sub))) && (!f.len || (f.len === "long" ? w.min >= 40 : w.min < 40 && w.min > 0)));
  if (f.o === "new") L.sort((a, b) => (b.y || 0) - (a.y || 0)); if (f.o === "old") L.sort((a, b) => (a.y || 9999) - (b.y || 9999)); if (f.o === "az") L.sort((a, b) => name(a).localeCompare(name(b), "ar"));
  const opt = (k, all, arr) => `<select data-k="${k}"><option value="">${all}</option>${arr.map(([v, t]) => `<option value="${esc(v)}"${f[k] == v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const n = L.length, T = q ? `نتائج «${q}»` : title || (f.t ? KINDS[f.t] : f.g || (f.sub === "ar" ? "مترجم للعربي" : "كل المكتبة"));
  app.innerHTML = `<div class="pg"><h1><bdi>${esc(T)}</bdi></h1><p role="status">${n.toLocaleString("ar")} ${n > 2 && n < 11 ? "أعمال" : "عمل"}</p></div>
  <nav class="chips" aria-label="النوع">${[["", "الكل"], ...Object.entries(KINDS)].map(([v, t]) => `<a href="#" data-t="${v}"${(f.t || "") === v ? ' aria-current="true"' : ""}>${t}</a>`).join("")}</nav>
  <div class="filters"><label>التصنيف${opt("g", "كل التصنيفات", genres().map(g => [g, g]))}</label><label>السنة${opt("y", "كل السنوات", [...new Set(IDX.map(DEC))].filter(Boolean).sort((a, b) => b - a).map(d => [d, `من ${d} إلى ${d + 9}`]))}</label><label>لغة العمل${opt("l", "كل اللغات", [["0", "صامت (يناسب الكل)"], ...count(w => w.lang).filter(x => x[1] > 2).map(x => [x[0], lang(x[0])])])}</label><label>الترجمة${opt("sub", "الكل", [["ar", "العربية"], ["en", "الإنجليزية"], ["any", "أي ترجمة"], ...count(w => w.s).filter(x => !["ar", "en"].includes(x[0]) && x[1] > 2).map(x => [x[0], lang(x[0])])])}</label><label>البلد${opt("c", "كل البلدان", count(w => w.c).filter(x => x[1] > 2).map(x => [x[0], x[0]]))}</label><label>المدة${opt("len", "الكل", [["long", "طويل (٤٠ دقيقة وأكثر)"], ["short", "قصير"]])}</label><label>الترتيب${opt("o", "الأشهر", [["new", "الأحدث إنتاجاً"], ["old", "الأقدم إنتاجاً"], ["az", "أبجدي"]])}</label>${Object.keys(f).some(k => k !== "q" && k !== "t") ? '<button class="btn" data-clear>مسح الفلاتر</button>' : ""}</div>
  <div class="grid" id="g"></div>${n ? "" : `<p class="empty">ما لقينا شي بهالاختيارات. جرّب كلمة أقصر أو امسح الفلاتر.</p>`}<button class="btn more" id="more" hidden>عرض المزيد</button>`;
  let at = 0; const add = () => { $("#g").insertAdjacentHTML("beforeend", L.slice(at, at += 60).map(w => card(w)).join("")); $("#more").hidden = at >= n };
  add(); $("#more").onclick = add;
  const go = o => { const z = { ...f, ...o }, u = new URLSearchParams(Object.entries(z).filter(e => e[1])); location.hash = "#/browse?" + u };
  app.querySelectorAll("select").forEach(s => s.onchange = () => go({ [s.dataset.k]: s.value }));
  app.querySelectorAll("[data-t]").forEach(a => a.onclick = e => { e.preventDefault(); go({ t: a.dataset.t }) });
  const c = $("[data-clear]"); if (c) c.onclick = () => { location.hash = "#/browse?" + new URLSearchParams(Object.entries({ q, t: f.t }).filter(e => e[1])) };
}

let ytP; const ytApi = () => ytP ||= new Promise((ok, no) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { ytP = null; no() }; document.head.append(s) });
function fail(box, w, url, msg) { box.querySelectorAll(".err,.wait").forEach(x => x.remove()); box.insertAdjacentHTML("beforeend", `<div class="err" role="alert"><p>${msg}</p><div class="acts"><a class="btn p" href="${esc(url)}" target="_blank" rel="noopener">افتحه من المصدر</a><a class="btn" href="#/removal?id=${esc(w.id)}&amp;why=broken">بلّغ عن رابط معطل</a></div></div>`) }
async function work(id) {
  let w; try { w = (await get(`data/w/${shard(id)}.json`))[id] } catch { app.innerHTML = '<p class="empty">تعذر تحميل صفحة العمل. تأكد من اتصالك وحدّث الصفحة.</p>'; return }
  if (!w) { app.innerHTML = '<p class="empty">هذا العمل ما عاد موجود بالمكتبة. ممكن انحذف من مصدره. <a href="#/">ارجع للرئيسية</a></p>'; return }
  document.title = (!location.hash && window.PTITLE) || name(w) + " | سينما A21";
  const subs = w.subs || [], eps = w.eps || [], yt = w.play.k === "yt", K = { official: "من القناة الرسمية", community: "من متطوعي ويكيميديا", ai: "ترجمة آلية" };
  subs.sort((a, b) => (["en", "ar"].indexOf(b.l) - ["en", "ar"].indexOf(a.l)));
  const rel = IDX.filter(x => x.id !== w.id && x.t === w.t && (x.g || []).filter(g => (w.g || []).includes(g)).length >= Math.min(2, (w.g || []).length));
  app.innerHTML = `<div class="work"><div><div class="player" id="pl"></div><div class="under"><button class="btn" id="fav"></button><span id="ql"></span>${w.alt ? '<button class="btn" id="alt">نسخة ثانية</button>' : ""}</div>
   <h1><bdi>${esc(name(w))}</bdi></h1>${w.ar && w.en ? `<p class="en"><bdi>${esc(w.en)}</bdi></p>` : ""}<p class="meta">${[KIND[w.t], w.y, mins(w.min), (w.g || []).join("، ")].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</p><p>${esc(w.sum)}</p>
   ${eps.length > 1 ? `<h2>الحلقات (${eps.length})</h2>${yt ? `<p class="meta">المعروض هو المتاح حالياً من القناة الرسمية، ممكن ما تكون السلسلة كاملة.</p>` : ""}<div class="eps">${eps.map((e, i) => `<button data-i="${i}"><b>${e.n ?? "•"}</b><span><bdi>${esc(e.t)}</bdi></span></button>`).join("")}</div>` : ""}</div>
   <aside><section class="box"><h2>الترجمات المتوفرة</h2>${subs.length ? `<ul class="subs">${subs.map(s => `<li><span>${esc(lang(s.l))}</span><small class="${s.k}">${K[s.k]}</small></li>`).join("")}</ul>` : `<p class="meta" style="margin:0">${w.silent ? "فيلم صامت، ما يحتاج ترجمة إلا للوحات المكتوبة." : yt ? "ما نقدر نأكد ترجمة لهذا العمل. جرّب زر الترجمة داخل مشغّل يوتيوب." : "ما فيه ترجمة مرخصة لهذا العمل للحين."}</p>`}</section>
   <section class="box"><h2>المصدر والرخصة</h2><dl><div><dt>المصدر</dt><dd><a href="${esc(w.url)}" target="_blank" rel="noopener">${SRC[w.src]}</a></dd></div><div><dt>الرخصة</dt><dd><a href="${esc(w.lic.u)}" target="_blank" rel="noopener"><bdi>${esc(w.lic.n)}</bdi></a></dd></div><div><dt>ليش قانوني</dt><dd>${esc(w.lic.b)}</dd></div>${w.by ? `<div><dt>صاحب العمل أو القناة</dt><dd><bdi>${esc(w.by)}</bdi></dd></div>` : ""}${w.wiki ? `<div><dt>معلومات أكثر</dt><dd><a href="${esc(w.wiki)}" target="_blank" rel="noopener">ويكيبيديا</a></dd></div>` : ""}</dl><p style="margin:14px 0 0"><a href="#/removal?id=${esc(w.id)}">طلب إزالة هذا العمل</a></p></section></aside></div>${row("أعمال مشابهة", rel, "", yt)}`;
  const box = $("#pl"), pos = store.get("pos", {}), old = pos[w.id] || {}; let cur = Math.min(old.i || 0, Math.max(0, eps.length - 1)), player, vid, last = 0;
  const savePos = (t, d) => { const a = Date.now(); if (a - last < 4000) return; last = a; LIVE.beat(w.id); const p = store.get("pos", {}); if (d && t > d * .95 && cur >= eps.length - 1) delete p[w.id]; else if (t > 8) p[w.id] = { t: Math.floor(t), i: cur, at: a }; const k = Object.entries(p).sort((x, y) => y[1].at - x[1].at).slice(0, 40); store.set("pos", Object.fromEntries(k)) };
  const mark = () => app.querySelectorAll(".eps button").forEach((b, i) => b.setAttribute("aria-pressed", i === cur));
  const kill = () => { try { player?.destroy?.() } catch {} player = null; if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid = null } };
  let timer; stop = () => { clearInterval(timer); kill(); stop = () => {} };
  function cover(img) { kill(); $("#ql").innerHTML = ""; box.innerHTML = `<button class="go" aria-label="تشغيل ${esc(name(w))}">${img ? `<img src="${esc(img)}" alt="">` : ""}<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg></span></button>`; $(".go").onclick = e => { e.currentTarget.disabled = true; LS.theatre(w, box, () => play(true)) } }
  async function play(auto, P = w.play) {
    kill(); clearInterval(timer); mark(); const from = (store.get("pos", {})[w.id] || {}), start = from.i === cur || (!eps.length && from.t) ? from.t || 0 : 0;
    if (P.k === "yt") {
      const v = eps[cur]?.v || P.v; box.innerHTML = '<div id="yt"></div>'; let Y; try { Y = await ytApi() } catch { return fail(box, w, "https://www.youtube.com/watch?v=" + v, "ما قدرنا نحمّل مشغّل يوتيوب. تأكد من الاتصال أو من مانع الإعلانات.") }
      if (!$("#yt", box)) return;
      player = new Y.Player("yt", { host: "https://www.youtube-nocookie.com", videoId: v, playerVars: { autoplay: auto ? 1 : 0, hl: "ar", cc_lang_pref: "ar", cc_load_policy: 1, rel: 0, playsinline: 1, start, origin: location.origin },
        events: { onError: e => fail(box, w, "https://www.youtube.com/watch?v=" + v, [100].includes(e.data) ? "صاحب القناة حذف هذا الفيديو أو خلاه خاص." : [101, 150].includes(e.data) ? "صاحب الحق ما يسمح بتشغيل هذا الفيديو هنا، أو إنه غير متاح في بلدك." : "ما اشتغل الفيديو من يوتيوب."), onStateChange: e => { if (e.data === 0 && cur < eps.length - 1) { cur++; play(true) } } } });
      timer = setInterval(() => { try { player.getPlayerState() === 1 && savePos(player.getCurrentTime(), player.getDuration()) } catch {} }, 5000); return;
    }
    const e = eps[cur], S = e?.f && P === w.play ? { 480: e.f } : P.s, ks = Object.keys(S).map(Number).sort((a, b) => a - b), pref = store.get("q", innerWidth < 700 ? 480 : 720); let q = ks.filter(k => k <= pref).pop() ?? ks[0];
    box.innerHTML = `<video controls playsinline preload="metadata" poster="${esc(w.thumb2 || w.thumb || "")}">${P === w.play || w.src === "commons" ? subs.filter(s => s.f).map(s => `<track kind="subtitles" srclang="${esc(s.l)}" label="${esc(lang(s.l) + (s.k === "ai" ? " (آلية)" : ""))}" src="subs/${encodeURIComponent(s.f)}">`).join("") : ""}</video>`;
    vid = $("video", box); const me = vid; let nudge = 0, beat = Date.now(); const src = (t, a) => { beat = Date.now(); me.src = S[q] + (nudge ? (S[q].includes("?") ? "&" : "?") + "r=" + nudge : ""); me.currentTime = t || 0; if (a) me.play().catch(() => {}) };
    me.onprogress = () => { beat = Date.now() };
    // المتصفح أحياناً يعلّق على جزء مخزّن ناقص من نفس الرابط: إذا وقف التحميل نهائياً نعيده برابط متجدد من نفس الثانية
    timer = setInterval(() => { if (vid !== me) return; const stuck = me.readyState < 3 && (me.seeking || !me.paused); if (!stuck) beat = Date.now(); else if (Date.now() - beat > (/archive\.org/.test(me.src) && !me.readyState ? 25000 : 6000) && nudge < 3) { nudge++; const go = !me.paused; src(me.currentTime, go) } }, 1000);
    me.onerror = () => { if (vid !== me) return; const lower = ks.filter(k => k < q).pop(); if (lower != null) { q = lower; src(me.currentTime, true); return } fail(box, w, w.url, "ما اشتغل الفيديو. ممكن المصدر مشغول الحين أو متصفحك ما يدعم الصيغة.") };
    let wt; const calm = () => { clearTimeout(wt); $(".wait", box)?.remove() }, busy = () => { clearTimeout(wt); wt = setTimeout(() => { if (vid !== me || $(".err", box) || $(".wait", box)) return; box.insertAdjacentHTML("beforeend", `<div class="wait" role="status">جاري التحميل من ${SRC[w.src]}…</div>`); wt = setTimeout(() => { const x = $(".wait", box); if (x) x.textContent = w.alt ? "المصدر بطيء الحين. انتظر شوي أو جرّب زر النسخة الثانية." : "المصدر بطيء الحين. انتظر شوي أو جرّب بعد دقايق." }, 12000) }, 700) };
    me.onwaiting = me.onseeking = busy; me.onplaying = me.onseeked = me.oncanplay = calm; if (auto) busy();
    me.ontimeupdate = () => { if (!me.paused && !me.seeking && me.readyState > 2) savePos(me.currentTime, me.duration) }; me.onended = () => { if (cur < eps.length - 1) { cur++; play(true) } };
    src(start, auto);
    const want = store.get("sub", "ar"), T = [...me.textTracks], pick = want === "off" ? null : T.find(t => t.language === want) || T.find(t => t.language === "ar") || T.find(t => t.language === "en"); T.forEach(t => t.mode = t === pick ? "showing" : "disabled");
    $("#ql").innerHTML = `${T.length ? `<label><span class="sr">الترجمة</span><select id="ss"><option value="off">بدون ترجمة</option>${T.map(t => `<option value="${esc(t.language)}"${t === pick ? " selected" : ""}>ترجمة: ${esc(t.label)}</option>`).join("")}</select></label> ` : ""}${ks.length > 1 ? `<label><span class="sr">الجودة</span><select id="qs">${ks.map(k => `<option value="${k}"${k === q ? " selected" : ""}>جودة ${k}</option>`).join("")}</select></label>` : ""}`;
    const ss = $("#ss"), qs = $("#qs"); if (ss) ss.onchange = () => { store.set("sub", ss.value); T.forEach(t => t.mode = t.language === ss.value ? "showing" : "disabled") };
    if (qs) qs.onchange = () => { q = +qs.value; store.set("q", q); src(me.currentTime, !me.paused) };
  }
  cover(w.thumb2 || w.thumb); mark(); LS.lights(w); LIVE.ads(w);
  app.querySelectorAll(".eps button").forEach(b => b.onclick = () => { cur = +b.dataset.i; play(true); box.scrollIntoView({ block: "center" }) });
  if (w.alt) $("#alt").onclick = () => play(true, w.alt);
  const fav = () => { const l = store.get("list", []), on = l.includes(w.id); $("#fav").textContent = on ? "محفوظ بقائمتي" : "أضف لقائمتي"; $("#fav").setAttribute("aria-pressed", on) }; fav();
  $("#fav").onclick = () => { const l = store.get("list", []); store.set("list", l.includes(w.id) ? l.filter(x => x !== w.id) : [w.id, ...l]); fav() };
}
const page = (t, sub, list) => app.innerHTML = `<div class="pg"><h1>${t}</h1><p>${sub}</p></div>` + (list.length ? `<div class="grid">${list.slice(0, 240).map(w => card(w)).join("")}</div>` : "");
const doc = (t, h) => app.innerHTML = `<div class="pg"><h1>${t}</h1></div><div class="doc">${h}</div>`;
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
function about() {
  const s = STATUS, n = x => (x || 0).toLocaleString("ar"), d = s.at ? new Date(s.at).toLocaleString("ar-SA-u-ca-gregory", { dateStyle: "long", timeStyle: "short" }) : "";
  doc("المصادر والرخص", `<p>الموقع دليل يشغّل العمل من مصدره. ما ننسخ الفيديوهات، وما نسحب شي من يوتيوب، وما نتجاوز إعلاناته ولا حجبه لأي بلد.</p>
  <h2>المكتبة الحين</h2><table><tr><th>أفلام</th><td>${n(s.types?.film)}، منها ${n(s.feature)} فيلم طويل</td></tr><tr><th>مسلسلات</th><td>${n(s.types?.series)}</td></tr><tr><th>أنمي</th><td>${n(s.types?.anime)}</td></tr><tr><th>مترجم للعربي</th><td>${n(s.subs?.ar)}</td></tr><tr><th>آخر تحديث</th><td>${d}</td></tr><tr><th>انرفض بالفحص</th><td>${n(s.rejected)}</td></tr></table>
  <h2>كيف نتحقق</h2><ul><li>${link("https://commons.wikimedia.org", "ويكيميديا كومنز")}: نقبل بس الملكية العامة ورخص المشاع اللي تسمح بإعادة النشر، ونعرض رخصة كل ملف.</li><li>${link("https://archive.org", "أرشيف الإنترنت")}: وجود الملف هناك ما يكفي. لازم يكون مر على أول عرض أكثر من ٩٥ سنة، أو تكون ملكيته العامة مثبتة في ويكي بيانات ومر عليه أكثر من ٥٠ سنة، وهي مدة حماية الأفلام في ${link("https://www.wipo.int/wipolex/en/text/542015", "النظام السعودي")}.</li><li>يوتيوب: بس من القنوات الرسمية تحت، وعبر المشغّل الرسمي.</li><li>أسماء الأعمال وبياناتها من ${link("https://www.wikidata.org", "ويكي بيانات")} برخصة مفتوحة. الترجمات من متطوعي كومنز برخصة ${link("https://creativecommons.org/licenses/by-sa/4.0/deed.ar", "المشاع الإبداعي")}.</li></ul>
  <p>مدة الحماية تختلف من بلد لبلد. عمل ملكيته عامة عندنا ممكن يكون محمي في بلد ثاني، فالمستخدم مسؤول عن نظام بلده.</p>
  <h2>القنوات الرسمية</h2><table>${(s.channels || []).map(c => `<tr><td>${link("https://www.youtube.com/channel/" + c.id, esc(c.n))}</td><td>${esc(c.b)}</td></tr>`).join("")}</table>`);
}
function platforms() {
  const P = [["https://www.youtube.com/feed/storefront", "أفلام يوتيوب المجانية", "أفلام بإعلانات، والمتاح يختلف حسب البلد."], ["https://shahid.mbc.net", "شاهد", "فيه قسم مجاني بإعلانات، والباقي باشتراك."], ["https://www.crunchyroll.com", "كرانشي رول", "أنمي رسمي، أغلبه باشتراك."], ["https://www.bilibili.tv", "بيلي بيلي", "أنمي مرخص، والمتاح يختلف حسب البلد."], ["https://www.viki.com", "فيكي", "مسلسلات آسيوية، جزء منها مجاني بإعلانات وفيه ترجمات عربية."], ["https://www.nfb.ca", "المجلس الوطني للأفلام في كندا", "أفلام ووثائقيات وأنميشن مجانية."], ["https://doc.aljazeera.net", "الجزيرة الوثائقية", "وثائقيات عربية."], ["https://tubitv.com", "توبي", "مكتبة كبيرة مجانية بإعلانات، ومحصور بدول معينة."], ["https://pluto.tv", "بلوتو", "قنوات وأفلام مجانية بإعلانات، ومحصور بدول معينة."]];
  doc("منصات مجانية رسمية", `<p>هذي مواقع أصحابها مرخصين، وما نقدر نشغّلها داخل موقعنا. روابط خارجية بس، وتوفرها يتغير حسب بلدك.</p><table>${P.map(p => `<tr><td>${link(p[0], p[1])}</td><td>${p[2]}</td></tr>`).join("")}</table>`);
}
function removal(p) {
  const id = p.get("id") || "", w = BY.get(id), c = window.SITE?.contact || "";
  doc("طلب إزالة محتوى", `<p>إذا كنت صاحب حق أو ممثله، أو لقيت رابط معطل أو ترجمة غلط، عبّ النموذج. نشيل العمل أول ونراجع بعدين إذا كان الطلب من صاحب حق.</p>
  <form class="form" id="rf"><label>العمل<input name="work" required value="${esc(w ? name(w) + " (" + id + ")" : id)}"></label><label>السبب<select name="why"><option>أنا صاحب الحق وأطلب الإزالة</option><option${p.get("why") ? " selected" : ""}>رابط معطل</option><option>معلومة أو ترجمة غلط</option><option>محتوى غير مناسب</option></select></label><label>اسمك وصفتك<input name="who" required autocomplete="name"></label><label>طريقة التواصل معك<input name="mail" type="email" required autocomplete="email" dir="ltr"></label><label>التفاصيل وإثبات الملكية<textarea name="txt" required></textarea></label><button class="btn p">جهّز الطلب</button><p id="ro" role="status"></p></form>`);
  $("#rf").onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), t = `طلب بخصوص: ${f.get("work")}\nالسبب: ${f.get("why")}\nالاسم والصفة: ${f.get("who")}\nالتواصل: ${f.get("mail")}\nالرابط: ${location.origin + location.pathname}#/w/${id}\n\n${f.get("txt")}\n\nأقر بأن المعلومات صحيحة وأني صاحب الحق أو مخوّل عنه إذا كان الطلب إزالة.`;
    if (c) { location.href = `mailto:${c}?subject=${encodeURIComponent("طلب إزالة: " + f.get("work"))}&body=${encodeURIComponent(t)}`; $("#ro").textContent = "فتحنا لك برنامج البريد والرسالة جاهزة. لازم ترسلها أنت." } else if (window.SITE?.issues) { open(window.SITE.issues + "?title=" + encodeURIComponent("طلب إزالة: " + f.get("work")) + "&body=" + encodeURIComponent(t.replace(/\nالتواصل: .*/, "")), "_blank", "noopener"); $("#ro").textContent = "فتحنا لك صفحة الطلب جاهزة. الصفحة عامة، فشلنا منها بريدك. لازم ترسلها أنت." }
    else { navigator.clipboard?.writeText(t).catch(() => {}); $("#ro").textContent = "الطلب جاهز ومنسوخ، بس بريد استقبال الطلبات ما تحدد للحين، فما انرسل شي." }
  };
}
const privacy = () => doc("الخصوصية", `<p>الموقع مستضاف على GitHub Pages، وممكن يسجّلون عنوان اتصالك لأسباب أمنية حسب <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">سياستهم</a>.</p><p>ما عندنا حسابات ولا إعلانات ولا تتبع. قائمتك ومكان وقوفك بالفيديو محفوظة في متصفحك بس، وتنمسح إذا مسحت بيانات المتصفح.</p><p>الصور والفيديوهات تجي مباشرة من ويكيميديا وأرشيف الإنترنت ويوتيوب، فهم يشوفون عنوان اتصالك مثل أي موقع تزوره. مشغّل يوتيوب ما يتحمل إلا إذا ضغطت تشغيل، وتشغيله يخضع ${link("https://www.youtube.com/t/terms", "لشروط يوتيوب")} و${link("https://policies.google.com/privacy", "سياسة خصوصية قوقل")}.</p>`);

function route_() {
  stop(); document.body.classList.remove("dark-room"); const h = decodeURI(location.hash.slice(1) || window.PAGE || "/"), [path, qs] = h.split("?"), p = new URLSearchParams(qs || ""), s = path.split("/").filter(Boolean);
  document.title = "سينما A21 | أفلام ومسلسلات وأنمي مجانية وقانونية"; $("#sug").hidden = true;
  let r; if (LIVE.route(s, p)) {} else if (s[0] === "w") r = work(decodeURIComponent(s[1] || ""));
  else if (s[0] === "browse") { if (document.activeElement !== $("#q")) $("#q").value = p.get("q") || ""; browse(p) }
  else if (s[0] === "new") page("وصل حديثاً", "آخر ما نزل في المصادر وانضاف تلقائياً.", IDX.filter(w => w.add).sort((a, b) => b.add.localeCompare(a.add)));
  else if (s[0] === "list") { const l = store.get("list", []).map(i => BY.get(i)).filter(Boolean); page("قائمتي", l.length ? "محفوظة في هذا الجهاز بس." : "ما حفظت شي للحين. افتح أي عمل واضغط «أضف لقائمتي».", l) }
  else if (s[0] === "about") about(); else if (s[0] === "platforms") platforms(); else if (s[0] === "removal") removal(p); else if (s[0] === "privacy") privacy(); else { home(); LIVE.home() }
  document.querySelectorAll(".top nav a").forEach(a => { const on = s[0] === "browse" ? a.hash === "#/browse?t=" + p.get("t") && !p.get("q") : s.length && a.hash === "#/" + s[0]; on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current") });
  if (!(document.activeElement === $("#q"))) scrollTo(0, 0); return r;
}
let LS; const route = () => LIVE.go(route_);
function searchBox() {
  const q = $("#q"), sug = $("#sug"); let t, on = -1;
  q.oninput = () => { clearTimeout(t); t = setTimeout(() => { const v = q.value.trim(); on = -1; const r = v ? FS.query(v, 6) : []; sug.innerHTML = r.map(w => `<a role="option" href="#/w/${encodeURIComponent(w.id)}">${w.thumb ? `<img src="${esc(w.thumb)}" alt="" onerror="this.style.visibility='hidden'">` : ""}<span><bdi>${esc(name(w))}</bdi><small>${[KIND[w.t], w.y].filter(Boolean).join("، ")}</small></span></a>`).join("") || (v ? '<a>ما لقينا شي قريب من هالكلمة</a>' : ""); sug.hidden = !v }, 90) };
  q.onkeydown = e => { const a = [...sug.querySelectorAll("a[href]")]; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); on = (on + (e.key === "ArrowDown" ? 1 : -1) + a.length) % (a.length || 1); a.forEach((x, i) => x.classList.toggle("on", i === on)) } else if (e.key === "Escape") sug.hidden = true; else if (e.key === "Enter" && on >= 0 && a[on]) { e.preventDefault(); q.blur(); location.hash = a[on].hash } };
  $(".search").onsubmit = e => { e.preventDefault(); clearTimeout(t); sug.hidden = true; const v = q.value.trim(); q.blur(); location.hash = v ? "#/browse?q=" + encodeURIComponent(v) : "#/browse" };
  addEventListener("click", e => { if (!e.target.closest(".search")) sug.hidden = true });
}
(async () => {
  try { [IDX, STATUS] = await Promise.all([get("data/index.json"), get("data/status.json").catch(() => ({}))]) } catch { app.innerHTML = '<p class="empty">تعذر تحميل المكتبة. حدّث الصفحة، وإذا فتحت الملف مباشرة من الجهاز شغّل الموقع من ملف التشغيل.</p>'; return }
  BY = new Map(IDX.map(w => [w.id, w])); FS = new FreeSearch(IDX); searchBox(); const L_ = window.LIVE_SITE; window.LIVE_SITE = (a, l) => LS = L_(a, l); LIVE.init({ app, esc, card, name, store, KIND, IDX: front, find: i => BY.get(i), go: f => LIVE.go(f) }); addEventListener("hashchange", route); route();
})();
})();
