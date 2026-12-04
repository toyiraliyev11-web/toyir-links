/* toyir.uz sayti — umumiy skript (04.12.2026): til (UZ/RU/EN), menyu, paydo bo'lish, yulduzli osmon, buyurtma formasi. */
(function () {
  "use strict";
  var LANGS = ["uz", "ru", "en"];

  // Til: matn data-ru / data-en atributlarida, o'zbekchasi elementning o'zida. Tanlov sahifalar orasida saqlanadi.
  var els = document.querySelectorAll("[data-ru],[data-en]");
  for (var i = 0; i < els.length; i++) els[i].setAttribute("data-uz", els[i].innerHTML);
  var phs = document.querySelectorAll("[data-ph-ru],[data-ph-en]");
  for (var p = 0; p < phs.length; p++) phs[p].setAttribute("data-ph-uz", phs[p].getAttribute("placeholder") || "");
  var body = document.body, btns = document.querySelectorAll(".lang button");
  window.setLang = function (l) {
    if (LANGS.indexOf(l) < 0) l = "uz";
    for (var i = 0; i < els.length; i++) { var v = els[i].getAttribute("data-" + l); if (v != null) els[i].innerHTML = v; }
    for (var j = 0; j < phs.length; j++) { var w = phs[j].getAttribute("data-ph-" + l); if (w != null) phs[j].setAttribute("placeholder", w); }
    for (var k = 0; k < btns.length; k++) btns[k].setAttribute("aria-pressed", btns[k].getAttribute("data-l") === l ? "true" : "false");
    document.documentElement.lang = l; window.lang = l;
    var t = body.getAttribute("data-t-" + l); if (t) document.title = t;
    try { localStorage.setItem("toyir-lang", l); } catch (e) {}
  };
  for (var b = 0; b < btns.length; b++) btns[b].addEventListener("click", function () { setLang(this.getAttribute("data-l")); });
  var saved = null; try { saved = localStorage.getItem("toyir-lang"); } catch (e) {}
  var q = /[?&]lang=(uz|ru|en)/.exec(location.search);
  setLang(q ? q[1] : saved || "uz");

  // Mobil menyu
  var burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.documentElement.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { document.documentElement.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.documentElement.classList.remove("menu-open"); });
  }

  // Bloklar ekranga kirganda ko'tariladi
  var rv = document.querySelectorAll(".card, .tr, .done li, .gal figure, .ph, .hero > *");
  for (var r = 0; r < rv.length; r++) rv[r].classList.add("rv");
  if (!("IntersectionObserver" in window)) { for (var n = 0; n < rv.length; n++) rv[n].classList.add("in"); }
  else {
    var io = new IntersectionObserver(function (es) {
      var c = 0;
      es.forEach(function (e) { if (!e.isIntersecting) return; e.target.style.setProperty("--d", (c++ * 70) + "ms"); e.target.classList.add("in"); io.unobserve(e.target); });
    }, { rootMargin: "0px 0px -5% 0px" });
    for (var m = 0; m < rv.length; m++) io.observe(rv[m]);
  }

  // Yulduzli osmon (qop-qora fonda): miltillovchi yulduzlar, aylantirganda parallaks, vaqti-vaqti bilan uchar yulduz
  (function () {
    var c = document.querySelector(".sky"); if (!c || !c.getContext) return;
    var x = c.getContext("2d"), S = [], W = 0, H = 0, d = 1, shoot = null, nextShoot = 2500;
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cols = ["255,255,255", "255,255,255", "205,220,255", "255,226,196"];
    function size() {
      d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      c.width = Math.round(W * d); c.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0);
      var cnt = Math.round(W * H / 1800); S = [];
      for (var i = 0; i < cnt; i++) {
        var l = Math.random() < .6 ? 0 : (Math.random() < .7 ? 1 : 2);
        S.push({ x: Math.random() * W, y: Math.random() * H, r: [.45, .8, 1.25][l] * (.7 + Math.random() * .6), l: l,
          a: .45 + Math.random() * .55, t: .6 + Math.random() * 2.2, p: Math.random() * 6.28, c: cols[Math.floor(Math.random() * cols.length)] });
      }
      if (still) draw(0);
    }
    function draw(t) {
      x.clearRect(0, 0, W, H);
      var sy = window.scrollY || 0;
      for (var i = 0; i < S.length; i++) {
        var s = S[i], k = [.03, .08, .15][s.l];
        var y = ((s.y - sy * k) % H + H) % H, tw = still ? 1 : .55 + .45 * Math.sin(t / 1000 * s.t + s.p);
        x.globalAlpha = s.a * tw; x.fillStyle = "rgb(" + s.c + ")"; x.beginPath(); x.arc(s.x, y, s.r, 0, 6.283); x.fill();
        if (s.l === 2) {
          var gr = x.createRadialGradient(s.x, y, 0, s.x, y, s.r * 5);
          gr.addColorStop(0, "rgba(" + s.c + "," + (.35 * tw) + ")"); gr.addColorStop(1, "rgba(" + s.c + ",0)");
          x.globalAlpha = 1; x.fillStyle = gr; x.beginPath(); x.arc(s.x, y, s.r * 5, 0, 6.283); x.fill();
        }
      }
      if (shoot) {
        var q = (t - shoot.t0) / shoot.dur;
        if (q >= 1) shoot = null;
        else {
          var L = Math.hypot(shoot.dx, shoot.dy), hx = shoot.x + shoot.dx * q, hy = shoot.y + shoot.dy * q;
          var ex = hx - shoot.dx / L * 130, ey = hy - shoot.dy / L * 130, g = x.createLinearGradient(hx, hy, ex, ey), al = Math.sin(q * Math.PI);
          g.addColorStop(0, "rgba(255,255,255," + al + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
          x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 1.6; x.beginPath(); x.moveTo(hx, hy); x.lineTo(ex, ey); x.stroke();
        }
      }
    }
    size(); window.addEventListener("resize", size);
    if (still) { window.addEventListener("scroll", function () { draw(0); }, { passive: true }); return; }
    (function f(t) {
      if (!document.hidden) {
        if (!shoot && t > nextShoot) {
          shoot = { x: W * (.3 + Math.random() * .7), y: H * Math.random() * .4, dx: -(260 + Math.random() * 220), dy: 160 + Math.random() * 120, t0: t, dur: 900 + Math.random() * 500 };
          nextShoot = t + 4000 + Math.random() * 6000;
        }
        draw(t);
      }
      requestAnimationFrame(f);
    })(0);
  })();

  // Buyurtma formasi: tayyor xabar bilan Telegram ochiladi (server yo'q, ma'lumot hech qayerda saqlanmaydi)
  var f = document.getElementById("order");
  if (f) {
    var err = document.getElementById("orderErr"), tx = document.getElementById("sendTx");
    var pre = /[?&]xizmat=([a-z]+)/.exec(location.search);
    if (pre) { var box = f.querySelector('input[data-k="' + pre[1] + '"]'); if (box) box.checked = true; }
    var HI = { uz: "Assalomu alaykum, Toyir aka! Men ", ru: "Здравствуйте, Тоир! Меня зовут ", en: "Hello Toyir! My name is " };
    var NEED = { uz: "Kerak: ", ru: "Нужно: ", en: "I need: " };
    var FROM = { uz: "(toyir.uz saytidan)", ru: "(с сайта toyir.uz)", en: "(from toyir.uz)" };
    var OK = { uz: "Telegram ochildi ✓", ru: "Telegram открыт ✓", en: "Telegram opened ✓" };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var l = window.lang || "uz", name = f.name.value.trim(), msg = f.msg.value.trim();
      var svc = [].slice.call(f.querySelectorAll('input[name="svc"]:checked')).map(function (c) { return c.getAttribute("data-v-" + l) || c.value; });
      if (!name || (!svc.length && !msg)) {
        err.hidden = false; f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); (name ? f.msg : f.name).focus(); return;
      }
      err.hidden = true;
      var lines = [HI[l] + name + "."];
      if (svc.length) lines.push(NEED[l] + svc.join(", ") + ".");
      if (msg) lines.push(msg);
      lines.push(FROM[l]);
      var text = lines.join("\n");
      try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); } catch (x) {}
      window.open("https://t.me/" + f.getAttribute("data-tg") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      var btn = f.querySelector(".send"); btn.classList.add("ok"); tx.textContent = OK[l];
      setTimeout(function () { btn.classList.remove("ok"); tx.innerHTML = tx.getAttribute("data-" + (window.lang || "uz")); }, 3500);
    });
  }
})();
