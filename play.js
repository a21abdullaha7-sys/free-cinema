"use strict";
/* تجارب سينما A21: تذكرة الليلة، آلة الزمن، الواجهة الحية، وصالة السينما */
window.LIVE_SITE = (A, L) => {
  const { app, esc, card, name, store } = A, { $, N } = L, has = (w, g) => (w.g || []).includes(g); let timers = [];
  const REEL = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="3"/><circle cx="24" cy="13" r="4.500"/><circle cx="24" cy="35" r="4.500"/><circle cx="13" cy="24" r="4.500"/><circle cx="35" cy="24" r="4.500"/></svg>';
  const MOOD = [["ضحكني", ["كوميدي"], "#d9822b"], ["خوّفني", ["رعب"], "#8f1d22"], ["شدّني", ["جريمة وغموض", "أكشن", "حربي"], "#2c5f73"], ["خذني لعالم ثاني", ["فانتازيا", "خيال علمي", "مغامرات"], "#56409a"], ["حرّك مشاعري", ["رومانسي", "دراما", "موسيقي"], "#a23d62"], ["علّمني شي", ["وثائقي", "تاريخي"], "#4d6b3c"], ["شي للعيال", ["أطفال", "كرتون", "عائلي"], "#c79a1e"], ["على حظي", [], "#3a4b47"]];
  const TIME = [["استراحة قهوة", "أقل من ١٥ دقيقة", w => w.min > 0 && w.min < 15], ["وقت العشا", "من ١٥ إلى ٥٠ دقيقة", w => w.min >= 15 && w.min <= 50], ["سهرة كاملة", "أكثر من ٥٠ دقيقة", w => w.min > 50], ["ما يهم", "أي مدة", () => true]];
  const TALK = [["أبيه مفهوم", "ترجمة عربية أو عربي أو صامت", w => (w.s || []).includes("ar") || (w.lang || []).includes("ar") || has(w, "صامت")], ["أي لغة", "عادي حتى بدون ترجمة", () => true]];
  const st = { m: null, t: null, l: null, seen: [] };
  const deal = L2 => { const top = [...L2].sort((a, b) => (b.pop || 0) - (a.pop || 0)).slice(0, 70), p = L.pickN(top.filter(w => !st.seen.includes(w.id)), 3); if (p.length < 3) { st.seen = []; p.push(...L.pickN(top.filter(w => !p.includes(w)), 3 - p.length)) } st.seen.push(...p.map(w => w.id)); return p };

  function tonight() {
    document.title = "وش أشوف الليلة؟ | سينما A21";
    const k = st.m == null ? 0 : st.t == null ? 1 : st.l == null ? 2 : 3, Q = ["وش تبي من الفيلم؟", "كم وقتك؟", "واللغة؟", "تذاكرك جاهزة"];
    app.innerHTML = `<section class="tn" style="--m:${st.m == null ? "#1a2825" : MOOD[st.m][2]}"><ol class="tn-p" aria-label="الخطوات">${[0, 1, 2].map(i => `<li class="${i < k ? "ok" : i === k ? "on" : ""}"></li>`).join("")}</ol><h1>${Q[k]}</h1><div id="tb"></div>${k ? `<button class="btn" id="bk">${k === 3 ? "ابدأ من جديد" : "رجوع"}</button>` : ""}</section>`;
    const b = $("#tb"), step = () => A.go(tonight);
    if (k === 0) { b.className = "moods"; b.innerHTML = MOOD.map((m, i) => `<button style="--c:${m[2]};--i:${i}"><b>${m[0]}</b></button>`).join(""); [...b.children].forEach((x, i) => x.onclick = () => { st.m = i; L.blip(360 + i * 50, .16, "triangle"); step() }) }
    else if (k < 3) { const O = k === 1 ? TIME : TALK; b.className = "opts"; b.innerHTML = O.map((o, i) => `<button style="--i:${i}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join(""); [...b.children].forEach((x, i) => x.onclick = () => { st[k === 1 ? "t" : "l"] = i; L.blip(480 + i * 60, .16, "triangle"); step() }) }
    else {
      const G = MOOD[st.m][1]; let T = A.IDX().filter(w => w.thumb && TIME[st.t][2](w) && TALK[st.l][2](w)), M = T.filter(w => !G.length || G.some(g => has(w, g))), note = "";
      if (M.length < 3) { M = A.IDX().filter(w => w.thumb && (!G.length || G.some(g => has(w, g))) && TALK[st.l][2](w)); note = "ما لقينا بنفس الوقت اللي اخترته، فهذي أقرب شي." }
      if (M.length < 3) M = A.IDX().filter(w => w.thumb && (!G.length || G.some(g => has(w, g))));
      const show = () => { const P = deal(M); b.className = "tix"; b.innerHTML = (note ? `<p>${note}</p>` : "") + P.map((w, i) => `<a class="tk" href="#/w/${encodeURIComponent(w.id)}" style="--i:${i}"><div class="tk-i"><img src="${esc(w.thumb)}" alt="" onerror="this.remove()"></div><div class="tk-t"><b><bdi>${esc(name(w))}</bdi></b><span>${[w.y, w.min && N(w.min) + " دقيقة"].filter(Boolean).join("، ")}</span><small>${esc((w.g || []).slice(0, 3).join("، "))}</small></div><i>شباك ${N(i + 1)}</i></a>`).join("") + '<button class="btn p" id="ag">غيّر التذاكر</button>'; $("#ag").onclick = () => { L.blip(300, .2, "sawtooth", .03, 700); show(); L.did("deal") } };
      show(); L.did("night");
    }
    if ($("#bk")) $("#bk").onclick = () => { if (k === 3) st.m = st.t = st.l = null; else if (k === 2) st.t = null; else st.m = null; step() };
  }

  /* الواجهة: خمس أعمال تتبدل، وتوقف إذا مريت عليها أو طلعت من الصفحة */
  function hero() {
    const big = u => (u || "").replace(/width=330/, "width=1280").replace(/\/\d+px-/, "/1280px-"), F = ["Q496266", "Q272599", "Q151599", "bl-spritefright", "Q927919"].map(i => A.find(i)).filter(Boolean), pool = A.IDX().filter(w => w.thumb && w.src !== "youtube" && (w.s || []).includes("ar") && w.min >= 5 && !F.includes(w)).slice(0, 24), S = [...F, ...L.pickN(pool, 6)].slice(0, 5), h = $(".hero", app); if (!h || S.length < 2) return;
    h.className = "hero live"; h.innerHTML = `${S.map((w, i) => `<img data-i="${i}" ${i ? "data-" : ""}src="${esc(big(w.thumb))}" alt="">`).join("")}<div class="hx"></div><div class="hd">${S.map((w, i) => `<button aria-label="${esc(name(w))}" data-i="${i}"><i></i></button>`).join("")}</div>`;
    let at = -1, t0 = 0, held = false, spent = 0; const D = 7000, im = [...h.querySelectorAll("img")], bt = [...h.querySelectorAll(".hd button")];
    im.forEach((m, i) => m.onerror = () => { const o = S[i].thumb; if (m.src !== o && !m.dataset.f) { m.dataset.f = 1; m.src = o } });
    const to = i => { if (i === at) return; at = i; spent = 0; const w = S[i]; [i, (i + 1) % S.length].forEach(k => { if (im[k].dataset.src) { im[k].src = im[k].dataset.src; delete im[k].dataset.src } }); im.forEach((m, k) => m.classList.toggle("on", k === i)); bt.forEach((b, k) => { b.setAttribute("aria-current", k === i); b.firstChild.style.transform = `scaleX(${k < i ? 1 : 0})` });
      $(".hx", h).innerHTML = `<h1><bdi>${esc(name(w))}</bdi></h1><p>${[A.KIND[w.t], w.y, (w.g || []).slice(0, 3).join(" و"), w.min && N(w.min) + " دقيقة"].filter(Boolean).map(esc).join("، ")}</p><div class="acts"><a class="btn p" href="#/w/${esc(w.id)}">شاهد الآن</a><a class="btn" href="#/tonight">وش أشوف الليلة؟</a></div>` };
    to(0); bt.forEach((b, i) => b.onclick = () => to(i)); h.onpointerenter = () => held = true; h.onpointerleave = () => held = false; h.onfocusin = () => held = true; h.onfocusout = () => held = false;
    if (L.calm.matches) return; let p = performance.now(); (function f(t) { if (!h.isConnected) return; const dt = Math.min(100, t - p); p = t; if (!held && !document.hidden) { spent += dt; bt[at].firstChild.style.transform = `scaleX(${Math.min(1, spent / D)})`; if (spent >= D) to((at + 1) % S.length) } requestAnimationFrame(f) })(p);
    if (matchMedia("(pointer:fine)").matches) h.onpointermove = e => { const r = h.getBoundingClientRect(); h.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3)); h.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3)) };
  }
  /* آلة الزمن: كل عمود سنة، والسحب يغيّر الأفلام مباشرة */
  function machine() {
    const Y = new Map(); for (const w of A.IDX()) if (w.y && w.thumb) (Y.get(w.y) || Y.set(w.y, []).get(w.y)).push(w); const a = Math.min(...Y.keys()), z = Math.max(...Y.keys()), mx = Math.max(...[...Y.values()].map(l => l.length)), s = document.createElement("section"); s.className = "sec tm";
    const nice = y => y < 1920 ? "بدايات السينما، والأفلام كانت صامتة." : y < 1930 ? "العصر الذهبي للسينما الصامتة." : y < 1946 ? "الصوت دخل السينما، والعالم داخل حرب." : y < 1970 ? "زمن الأبيض والأسود الجميل." : y < 2000 ? "ألوان وتجارب جديدة." : "أعمال مفتوحة من زمننا.";
    s.innerHTML = `<header><h2>آلة الزمن</h2></header><div class="tm-b"><div class="tm-y"><output></output><p></p></div><div class="tm-r"><div class="tm-c" aria-hidden="true">${Array.from({ length: z - a + 1 }, (_, i) => `<i style="--h:${Math.sqrt((Y.get(a + i)?.length || 0) / mx)}"></i>`).join("")}</div><input type="range" min="${a}" max="${z}" value="1927" dir="ltr" aria-label="اختر السنة"></div></div><div class="row wide"></div>`;
    const i = $("input", s), o = $("output", s), r = $(".row", s), C = [...$(".tm-c", s).children]; let was, tt; const paint = () => { const y = +i.value; o.textContent = y; $("p", s).textContent = nice(y); C.forEach((c, k) => c.classList.toggle("on", k === y - a)); let k = y; for (let d = 1; !Y.has(k) && d < 60; d++) k = Y.has(y - d) ? y - d : Y.has(y + d) ? y + d : k; clearTimeout(tt); tt = setTimeout(() => { if (k === was) return; was = k; r.innerHTML = [...Y.get(k)].sort((p, q) => (q.pop || 0) - (p.pop || 0)).slice(0, 14).map(w => card(w, true)).join(""); r.scrollTo(0, 0); r.classList.remove("fl"); void r.offsetWidth; r.classList.add("fl") }, 60) };
    i.oninput = () => { paint(); L.blip(200 + (i.value - a) * 5, .04) }; i.onchange = () => L.did("time"); paint(); const S = app.querySelectorAll(".sec"); (S[1] || S[0] || app.lastElementChild).after(s);
  }
  /* إحصاء بسيط لتجربة صالة السينما: ستارة وعد تنازلي قبل التشغيل، وإطفاء الأنوار */
  function theatre(w, box, start) {
    if (w.play.k === "yt" || L.calm.matches || store.get("cut", 0)) return start();
    const c = document.createElement("div"); c.className = "cur"; c.innerHTML = '<div class="cl"></div><div class="cr"></div><div class="cn"><b>3</b></div><button class="btn">تخطّ</button>'; box.append(c); let n = 3, done; const end = () => { if (done) return; done = 1; clearInterval(t); if (!box.isConnected) return; start(); box.append(c); c.classList.add("op"); setTimeout(() => c.remove(), 1100) }; $("button", c).onclick = e => { e.stopPropagation(); store.set("cut", 1); end() };
    L.blip(880, .1, "square", .03); const t = setInterval(() => { if (!--n) return end(); const b = $("b", c); b.textContent = n; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; L.blip(880, .1, "square", .03) }, 800);
  }
  function lights(w) {
    const u = $(".under", app); if (!u) return; const b = document.createElement("button"); b.className = "btn"; b.id = "lt"; const set = v => { document.body.classList.toggle("dark-room", v); b.textContent = v ? "شغّل الأنوار" : "طفّي الأنوار"; b.setAttribute("aria-pressed", v) }; b.onclick = () => { const v = !document.body.classList.contains("dark-room"); set(v); L.blip(v ? 240 : 420, .12); if (v) { L.did("dark"); $("#pl").scrollIntoView({ block: "center", behavior: "smooth" }) } }; u.append(b); set(false);
    const s = document.createElement("div"); s.className = "glow"; if (w.thumb) s.style.backgroundImage = `url("${w.thumb.replace(/"/g, "%22")}")`; $("#pl").before(s);
  }
  return {
    name: "سينما A21", verb: "مشاهدة", unit: "أعمال شفتها", genre: g => "#/browse?g=" + encodeURIComponent(g), medal: REEL, empty: "شغّل أول فيلم، وذوقك يبدأ يبان هنا.",
    ranks: ["زائر جديد", "صديق الشاشة", "راعي سهرات", "ناقد الحي", "خبير سينما", "أسطورة الشاشة"],
    badges: [{ id: "a", t: "أول تذكرة", d: "شغّلت أول عمل", ok: s => s.works >= 1 }, { id: "b", t: "سهرة كاملة", d: "ساعة مشاهدة", ok: s => s.min >= 60 }, { id: "c", t: "ماراثون", d: "خمس ساعات مشاهدة", ok: s => s.min >= 300 }, { id: "d", t: "متنوع", d: "ست تصنيفات مختلفة", ok: s => s.genres >= 6 }, { id: "e", t: "ملتزم", d: "ثلاث أيام ورا بعض", ok: s => s.streak >= 3 }, { id: "f", t: "أسبوع سينما", d: "سبع أيام ورا بعض", ok: s => s.streak >= 7 }, { id: "g", t: "مسافر عبر الزمن", d: "جربت آلة الزمن", ok: s => s.x.time }, { id: "h", t: "صالة مظلمة", d: "طفّيت الأنوار", ok: s => s.x.dark }, { id: "i", t: "صاحب مزاج", d: "طلبت تذاكر الليلة", ok: s => s.x.night }, { id: "j", t: "جامع أفلام", d: "شفت عشر أعمال", ok: s => s.works >= 10 }],
    routes: { tonight }, home() { hero(); machine() }, leave() { document.body.classList.remove("dark-room") }, theatre, lights
  };
};
