/* Ava Kesht Khorram — interactions & motion (vanilla, Lenis optional) */
(function () {
  "use strict";
  var D = window.AKK_I18N || { en: {} };
  var WA = "https://wa.me/989011331855";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var lang = "en";
  function t(k) { return (D[lang] && D[lang][k]) || (D.en && D.en[k]) || ""; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function waLink(msg) { return WA + "?text=" + encodeURIComponent(msg); }
  function rtl() { return root.dir === "rtl"; }

  /* ---------- product controls ---------- */
  $$(".prod").forEach(function (card) {
    var box = document.createElement("div");
    box.className = "prod__add";
    box.innerHTML =
      '<span class="qty"><input type="number" min="1" step="1" value="1" inputmode="numeric" data-i18n-aria="qty_label">' +
      '<select data-i18n-aria="qty_label"><option value="t" data-i18n="unit_t">tonnes</option><option value="c" data-i18n="unit_c">containers</option></select></span>' +
      '<button type="button" class="btn btn--red btn--sm js-add" data-i18n="btn_add">Add to enquiry</button>' +
      '<a class="btn btn--line btn--sm js-enq" target="_blank" rel="noopener" data-i18n="btn_enquire">Enquire</a>';
    $(".prod__body", card).appendChild(box);
    $("input", box).addEventListener("input", function () { updateEnquire(card); });
    $("select", box).addEventListener("change", function () { updateEnquire(card); });
    $(".js-add", box).addEventListener("click", function () { addItem(card); });
  });
  function cardQty(card) {
    var q = parseFloat($("input", card).value);
    return { qty: q > 0 ? q : 1, unit: $("select", card).value };
  }
  function updateEnquire(card) {
    var q = cardQty(card);
    $(".js-enq", card).href = waLink(t("msg_hi") + "\n" + t("msg_product") + ": " + t(card.dataset.name) + " (" + t(card.querySelector(".prod__var").dataset.i18n) + ")\n" + t("msg_qty") + ": " + q.qty + " " + t(q.unit === "c" ? "unit_c" : "unit_t"));
  }

  /* ---------- season cells ---------- */
  $$(".srow[data-months]").forEach(function (row) {
    var on = row.dataset.months.split(",").map(Number);
    for (var m = 1; m <= 12; m++) {
      var c = document.createElement("span");
      c.className = "cell" + (on.indexOf(m) > -1 ? " on" : "");
      c.setAttribute("aria-hidden", "true");
      c.style.transitionDelay = m * 50 + "ms";
      row.appendChild(c);
    }
  });

  /* ---------- language ---------- */
  function splitHero() {
    var h = $(".hero__title"), words = t("hero_title").split(" ");
    h.setAttribute("aria-label", t("hero_title"));
    h.innerHTML = words.map(function (w, i) {
      var inner = esc(w);
      if (i === words.length - 1 && lang === "en") inner = "<em>" + inner + "</em>";
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + inner + "</span></span>";
    }).join(" ");
  }
  function applyLang(l) {
    lang = D[l] ? l : "en";
    root.lang = lang;
    root.dir = lang === "en" ? "ltr" : "rtl";
    document.title = t("page_title");
    $$("[data-i18n]").forEach(function (el) { var v = t(el.dataset.i18n); if (v) el.textContent = v; });
    $$("[data-i18n-alt]").forEach(function (el) { el.alt = t(el.dataset.i18nAlt); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$(".lang a").forEach(function (a) { a.setAttribute("aria-current", a.dataset.lang === lang ? "true" : "false"); });
    $("#drawer").setAttribute("aria-label", t("dr_title"));
    splitHero();
    $$(".prod").forEach(updateEnquire);
    $$(".js-wa-quote").forEach(function (a) { a.href = waLink(t("msg_hi")); });
    renderBasket();
    $$(".scramble.in").forEach(scramble);
    layoutPin();
  }
  $$(".lang a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      history.replaceState(null, "", "#" + a.dataset.lang);
      applyLang(a.dataset.lang);
    });
  });
  window.addEventListener("hashchange", function () {
    var h = location.hash.slice(1);
    if (D[h]) applyLang(h);
  });

  /* ---------- scramble ---------- */
  var GLYPHS = { en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ/—", fa: "ابپتجچحخدرزسشصعفقکگلمنوهی", ar: "ابتثجحخدذرزسشصضطعغفقكلمنهوي" };
  function scramble(el) {
    var final = t(el.dataset.i18n) || el.textContent;
    if (reduce) { el.textContent = final; return; }
    var g = GLYPHS[lang], start = performance.now(), dur = 700, id = (el._sid = (el._sid || 0) + 1);
    (function frame(now) {
      if (el._sid !== id) return;
      var p = Math.min(1, (now - start) / dur), out = "";
      for (var i = 0; i < final.length; i++) {
        var ch = final[i];
        out += ch === " " || i / final.length < p ? ch : g[(Math.random() * g.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }

  /* ---------- reveals ---------- */
  $$(".sec h2, .about__text, .about__list li, .steps li, .world__side, .contact__person, .form, .cat__note, .season__note").forEach(function (el) { el.classList.add("rise"); });
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.classList.contains("scramble")) scramble(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }) : null;
  $$(".reveal, .rise, .scramble, .season__table, .world__map").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });

  /* ---------- filter ---------- */
  $$(".chip[data-filter]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      $$(".chip[data-filter]").forEach(function (c) { var on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on); });
      $$(".prod").forEach(function (p) { p.hidden = f !== "all" && p.dataset.cat !== f; });
      layoutPin();
    });
  });

  /* ---------- basket ---------- */
  var items = [];
  try { items = JSON.parse(localStorage.getItem("akk-basket") || "[]"); } catch (e) { items = []; }
  var drawer = $("#drawer"), scrim = $(".scrim"), bBtn = $(".basket-btn"), toastEl = $(".toast"), toastT;
  function save() { try { localStorage.setItem("akk-basket", JSON.stringify(items)); } catch (e) {} }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2200);
  }
  function unitLabel(u) { return t(u === "c" ? "unit_c" : "unit_t"); }
  function renderBasket() {
    var list = $(".drawer__list");
    list.innerHTML = items.map(function (it, i) {
      return "<li><div><b>" + esc(t(it.name)) + "</b><span>" + it.qty + " " + esc(unitLabel(it.unit)) + '</span></div><button type="button" data-rm="' + i + '">' + esc(t("remove")) + "</button></li>";
    }).join("");
    $(".drawer__empty").hidden = items.length > 0;
    $(".drawer__send").disabled = !items.length;
    $(".badge").textContent = items.length;
  }
  function addItem(card) {
    var q = cardQty(card), found = null;
    items.forEach(function (it) { if (it.id === card.dataset.id && it.unit === q.unit) found = it; });
    if (found) found.qty += q.qty; else items.push({ id: card.dataset.id, name: card.dataset.name, qty: q.qty, unit: q.unit });
    save(); renderBasket(); toast(t("added"));
    var b = $(".badge"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }
  $(".drawer__list").addEventListener("click", function (e) {
    var i = e.target.getAttribute("data-rm");
    if (i === null) return;
    items.splice(+i, 1); save(); renderBasket();
  });
  var lastFocus;
  function openDrawer() {
    lastFocus = document.activeElement;
    scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add("is-on"); });
    drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); bBtn.setAttribute("aria-expanded", "true");
    drawer.focus(); if (lenis) lenis.stop();
  }
  function closeDrawer() {
    scrim.classList.remove("is-on"); setTimeout(function () { scrim.hidden = true; }, 400);
    drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); bBtn.setAttribute("aria-expanded", "false");
    if (lenis) lenis.start(); if (lastFocus) lastFocus.focus();
  }
  bBtn.addEventListener("click", openDrawer);
  scrim.addEventListener("click", closeDrawer);
  $(".drawer__close").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer(); });
  $(".drawer__send").addEventListener("click", function () {
    if (!items.length) return;
    var msg = t("msg_hi") + "\n\n" + t("msg_items") + "\n" + items.map(function (it) { return "- " + t(it.name) + ": " + it.qty + " " + unitLabel(it.unit); }).join("\n");
    window.open(waLink(msg), "_blank", "noopener");
  });

  /* ---------- contact form ---------- */
  $("#quote-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, name = f.name.value.trim();
    if (!name) { f.name.setAttribute("aria-invalid", "true"); f.name.focus(); toast(t("need_name")); return; }
    f.name.removeAttribute("aria-invalid");
    var lines = [t("msg_hi"), "", t("msg_name") + ": " + name];
    if (f.company.value.trim()) lines.push(t("msg_company") + ": " + f.company.value.trim());
    if (f.country.value.trim()) lines.push(t("msg_country") + ": " + f.country.value.trim());
    lines.push(t("msg_product") + ": " + t(f.product.value));
    if (f.qty.value.trim()) lines.push(t("msg_qty") + ": " + f.qty.value.trim());
    if (f.message.value.trim()) lines.push("", f.message.value.trim());
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  });

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    try { lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 }); } catch (e) { lenis = null; }
  }
  $$('a[href^="#"]:not([data-lang])').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href"), target = id.length > 1 && document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: id === "#top" ? 0 : -10 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      if (target.id === "main") { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); }
    });
  });

  /* ---------- pinned horizontal catalogue ---------- */
  var pin = $(".cat__pin"), track = $(".cat__track"), dist = 0, pinned = false;
  function layoutPin() {
    pinned = !reduce && innerWidth >= 1000;
    root.classList.toggle("is-pinned", pinned);
    track.style.transform = "";
    if (!pinned) { pin.style.height = ""; dist = 0; return; }
    var r = track.getBoundingClientRect(), pad = parseFloat(getComputedStyle($(".cat__sticky")).paddingInlineEnd) || 40;
    dist = Math.max(0, rtl() ? pad - r.left : r.right - (innerWidth - pad));
    pin.style.height = innerHeight + dist + "px";
  }

  /* ---------- cursor & magnetic ---------- */
  var cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  if (fine && !reduce) {
    root.classList.add("has-cursor");
    addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    $$(".prod").forEach(function (p) {
      p.addEventListener("mouseenter", function () { cur.classList.add("is-view"); });
      p.addEventListener("mouseleave", function () { cur.classList.remove("is-view"); });
    });
    $$(".prod a, .prod button, .prod input, .prod select").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cur.classList.remove("is-view"); });
      el.addEventListener("mouseleave", function () { cur.classList.add("is-view"); });
    });
    $$(".magnetic, .prod .btn").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var b = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - b.left - b.width / 2) * 0.28 + "px");
        el.style.setProperty("--my", (e.clientY - b.top - b.height / 2) * 0.35 + "px");
      });
      el.addEventListener("mouseleave", function () { el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px"); });
    });
  }

  /* ---------- hero parallax ---------- */
  var hero = $(".hero"), media = $(".hero__media"), hx = 0, hy = 0, thx = 0, thy = 0;
  if (fine && !reduce) hero.addEventListener("mousemove", function (e) {
    thx = e.clientX / innerWidth - 0.5; thy = e.clientY / innerHeight - 0.5;
  });

  /* ---------- main loop ---------- */
  var bar = $(".progress span"), hdr = $(".hdr"), mTrack = $(".marquee__track");
  var lastY = scrollY, vel = 0, mxPos = 0;
  function loop(time) {
    if (lenis) lenis.raf(time);
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    vel += (y - lastY - vel) * 0.2; lastY = y;
    bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    hdr.classList.toggle("is-solid", y > 40);
    hdr.classList.toggle("is-hidden", y > 500 && vel > 2 && !drawer.classList.contains("is-open"));
    if (!reduce) {
      var half = mTrack.scrollWidth / 2;
      mxPos += (vel < -0.5 ? 1 : -1) * (0.6 + Math.abs(vel) * 0.35);
      if (half) { mxPos = mxPos % half; if (mxPos > 0) mxPos -= half; }
      var skew = Math.max(-8, Math.min(8, vel * -0.25));
      mTrack.style.transform = "translate3d(" + mxPos + "px,0,0) skewX(" + skew + "deg)";
      if (y < innerHeight * 1.2) {
        hx += (thx - hx) * 0.06; hy += (thy - hy) * 0.06;
        media.style.transform = "translate3d(" + hx * -24 + "px," + (hy * -16 + y * 0.22) + "px,0)";
      }
      if (pinned && dist) {
        var r = pin.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (pin.offsetHeight - innerHeight)));
        track.style.transform = "translate3d(" + (rtl() ? 1 : -1) * p * dist + "px,0,0)";
      }
      if (fine) {
        rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
        dot.style.transform = "translate(" + mx + "px," + my + "px)";
        ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      }
    }
    requestAnimationFrame(loop);
  }

  /* ---------- preloader ---------- */
  var loader = $(".loader");
  function ready() { root.classList.add("is-ready"); }
  function runLoader() {
    if (reduce || !loader) { if (loader) loader.classList.add("is-gone"); ready(); return; }
    var num = $(".loader__count span"), t0 = performance.now(), dur = 1700;
    (function count(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(e * 100);
      if (p < 1) return requestAnimationFrame(count);
      loader.classList.add("is-out");
      setTimeout(ready, 350);
      setTimeout(function () { loader.classList.add("is-gone"); }, 1200);
    })(t0);
  }

  /* ---------- init ---------- */
  var h = location.hash.slice(1);
  applyLang(D[h] ? h : "fa");
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layoutPin, 150); });
  addEventListener("load", layoutPin);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutPin);
  requestAnimationFrame(loop);
  runLoader();
})();
