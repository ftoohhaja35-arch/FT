(function () {
  var root = document.documentElement;
  var toggle = document.getElementById("langToggle");
  var sheet = document.getElementById("sheet");
  var app = document.getElementById("app");
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
  var labels = Array.prototype.slice.call(document.querySelectorAll("[data-en-label]"));
  var images = Array.prototype.slice.call(document.querySelectorAll("[data-alt-en]"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen"));
  var lastFocus = null;

  var copy = {
    ar: {
      title: "FT7ajam | م. فتح الرحمن هجام",
      description: "موقع م. فتح الرحمن هجام (FT7ajam)، مهندس برمجة وشبكات. أنظمة للشركات والمنظمات، كاميرات مراقبة، إدارة مشاريع، وأكواد وخوارزميات."
    },
    en: {
      title: "FT7ajam | Eng. Fathelrahman Hajam",
      description: "Portfolio of Eng. Fathelrahman Hajam (FT7ajam), a programming and networks engineer. Systems for organizations, CCTV, project management, code, and algorithms."
    }
  };

  nodes.forEach(function (el) { el.dataset.ar = (el.textContent || "").trim(); });
  labels.forEach(function (el) { el.dataset.arLabel = el.getAttribute("aria-label") || ""; });

  function setLang(lang) {
    var en = lang === "en";
    var pack = en ? copy.en : copy.ar;
    root.lang = en ? "en" : "ar";
    root.dir = en ? "ltr" : "rtl";
    nodes.forEach(function (el) { el.textContent = en ? el.dataset.en : el.dataset.ar; });
    labels.forEach(function (el) {
      el.setAttribute("aria-label", en ? el.dataset.enLabel : el.dataset.arLabel);
    });
    images.forEach(function (img) { img.alt = en ? img.dataset.altEn : img.dataset.altAr; });
    if (toggle) {
      toggle.textContent = en ? "عر" : "EN";
      toggle.setAttribute("aria-label", en ? "التبديل إلى العربية" : "Switch to English");
      toggle.setAttribute("aria-pressed", en ? "true" : "false");
    }
    document.title = pack.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", pack.description);
    try { localStorage.setItem("ft7ajam-lang", en ? "en" : "ar"); } catch (err) {}
  }

  var saved = null;
  try { saved = localStorage.getItem("ft7ajam-lang"); } catch (err) { saved = null; }
  if (saved === "en" || saved === "ar") setLang(saved);
  if (toggle) toggle.addEventListener("click", function () { setLang(root.lang === "ar" ? "en" : "ar"); });

  function showTab(id, fromHash) {
    var known = screens.some(function (screen) { return screen.id === id; });
    if (!known) id = "home";
    screens.forEach(function (screen) {
      var on = screen.id === id;
      screen.hidden = !on;
      screen.classList.toggle("is-active", on);
      screen.setAttribute("aria-hidden", on ? "false" : "true");
    });
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-tab") === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    var active = document.getElementById(id);
    if (active) active.scrollTop = 0;
    if (!fromHash && location.hash !== "#" + id) {
      history.replaceState(null, "", "#" + id);
    }
  }

  document.addEventListener("click", function (event) {
    var opener = event.target.closest("[data-open-tab]");
    if (!opener) return;
    event.preventDefault();
    showTab(opener.getAttribute("data-open-tab") || opener.getAttribute("data-tab"));
  });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      showTab(tab.getAttribute("data-tab"));
    });
    tab.addEventListener("keydown", function (event) {
      var index = tabs.indexOf(tab);
      var next = index;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        var dir = event.key === "ArrowRight" ? 1 : -1;
        if (root.dir === "rtl") dir *= -1;
        next = (index + dir + tabs.length) % tabs.length;
      } else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      showTab(tabs[next].getAttribute("data-tab"));
    });
  });

  function setSheet(open, opener) {
    if (!sheet) return;
    if (open) {
      lastFocus = opener || document.activeElement;
      sheet.hidden = false;
      app.classList.add("is-sheet");
      var cancel = sheet.querySelector(".sheet-cancel");
      if (cancel) cancel.focus();
    } else {
      sheet.hidden = true;
      app.classList.remove("is-sheet");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }

  document.addEventListener("click", function (event) {
    var openBtn = event.target.closest("[data-open-sheet]");
    if (openBtn) {
      event.preventDefault();
      setSheet(true, openBtn);
      return;
    }
    if (event.target.closest("[data-close-sheet]")) setSheet(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sheet && !sheet.hidden) setSheet(false);
  });

  var initial = (location.hash || "").replace("#", "");
  showTab(initial || "home", true);
  window.addEventListener("hashchange", function () {
    showTab((location.hash || "").replace("#", ""), true);
  });

  var canvas = document.getElementById("net");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var width = 0;
  var height = 0;
  var points = [];
  var running = false;
  var raf = 0;
  var last = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = width < 760 ? 18 : 36;
    points = [];
    for (var i = 0; i < count; i++) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22
      });
    }
  }

  function frame(t) {
    raf = window.requestAnimationFrame(frame);
    if (t - last < (width < 760 ? 34 : 16)) return;
    last = t;
    ctx.clearRect(0, 0, width, height);
    var reach = width < 760 ? 110 : 150;
    for (var i = 0; i < points.length; i++) {
      var a = points[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;
      for (var j = i + 1; j < points.length; j++) {
        var b = points[j];
        var dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < reach) {
          ctx.strokeStyle = "rgba(100, 210, 255," + ((1 - dist / reach) * 0.28).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(10, 132, 255, 0.9)";
    points.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function start() {
    if (running || motion.matches) return;
    running = true;
    raf = window.requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    window.cancelAnimationFrame(raf);
  }
  resize();
  start();
  window.addEventListener("resize", function () {
    window.clearTimeout(resize._t);
    resize._t = window.setTimeout(resize, 150);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });
})();
