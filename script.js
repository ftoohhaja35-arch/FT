(function () {
  var root = document.documentElement;
  var toggle = document.getElementById("langToggle");
  var nav = document.getElementById("navLinks");
  var navBtn = document.getElementById("navToggle");
  var year = document.getElementById("year");
  var desc = document.querySelector('meta[name="description"]');
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
  var images = Array.prototype.slice.call(document.querySelectorAll("[data-alt-en]"));

  var copy = {
    ar: {
      title: "FT7ajam | م. فتح الرحمن هجام",
      description:
        "موقع م. فتح الرحمن هجام (FT7ajam)، مهندس برمجة وشبكات. أنظمة للشركات والمنظمات، كاميرات مراقبة، إدارة مشاريع، وأكواد وخوارزميات."
    },
    en: {
      title: "FT7ajam | Eng. Fathelrahman Hajam",
      description:
        "Portfolio of Eng. Fathelrahman Hajam (FT7ajam), a programming and networks engineer. Systems for organizations, CCTV, project management, code, and algorithms."
    }
  };

  nodes.forEach(function (el) {
    el.dataset.ar = (el.textContent || "").trim();
  });

  function setLang(lang) {
    var en = lang === "en";
    var pack = en ? copy.en : copy.ar;
    root.lang = en ? "en" : "ar";
    root.dir = en ? "ltr" : "rtl";
    nodes.forEach(function (el) {
      el.textContent = en ? el.dataset.en : el.dataset.ar;
    });
    images.forEach(function (img) {
      img.alt = en ? img.dataset.altEn : img.dataset.altAr;
    });
    if (toggle) {
      toggle.textContent = en ? "عر" : "EN";
      toggle.setAttribute("aria-label", en ? "التبديل إلى العربية" : "Switch to English");
      toggle.setAttribute("aria-pressed", en ? "true" : "false");
    }
    if (navBtn) {
      navBtn.setAttribute("aria-label", en ? "Menu" : "القائمة");
    }
    document.title = pack.title;
    if (desc) desc.setAttribute("content", pack.description);
    try {
      localStorage.setItem("ft7ajam-lang", en ? "en" : "ar");
    } catch (err) {
      /* private mode */
    }
  }

  var saved = null;
  try {
    saved = localStorage.getItem("ft7ajam-lang");
  } catch (err) {
    saved = null;
  }
  if (saved === "en" || saved === "ar") setLang(saved);

  if (toggle) {
    toggle.addEventListener("click", function () {
      setLang(root.lang === "ar" ? "en" : "ar");
    });
  }

  function closeNav() {
    if (!nav || !navBtn) return;
    nav.classList.remove("is-open");
    navBtn.setAttribute("aria-expanded", "false");
  }

  if (navBtn && nav) {
    navBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (event.target.closest("#navLinks") || event.target.closest("#navToggle")) return;
      closeNav();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  var canvas = document.getElementById("net");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var width = 0;
  var height = 0;
  var nodesNet = [];
  var drops = [];
  var running = false;
  var raf = 0;
  var last = 0;
  var glyphs = "01{}[]<>/=+*#$@".split("");

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var mobile = width < 760;
    var count = mobile ? 22 : 42;
    nodesNet = [];
    for (var i = 0; i < count; i++) {
      nodesNet.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (mobile ? 0.18 : 0.28),
        vy: (Math.random() - 0.5) * (mobile ? 0.18 : 0.28)
      });
    }
    var cols = mobile ? 12 : 22;
    drops = [];
    for (var c = 0; c < cols; c++) {
      drops.push({
        x: ((c + 0.5) * width) / cols,
        y: Math.random() * height,
        v: 0.28 + Math.random() * 0.7,
        ch: glyphs[c % glyphs.length]
      });
    }
  }

  function frame(t) {
    raf = window.requestAnimationFrame(frame);
    var minDelta = width < 760 ? 34 : 16;
    if (t - last < minDelta) return;
    last = t;
    ctx.clearRect(0, 0, width, height);

    ctx.font = "12px ui-monospace, monospace";
    ctx.fillStyle = "rgba(62, 224, 197, 0.13)";
    for (var d = 0; d < drops.length; d++) {
      var drop = drops[d];
      ctx.fillText(drop.ch, drop.x, drop.y);
      drop.y += drop.v;
      if (drop.y > height + 16) {
        drop.y = -12;
        drop.ch = glyphs[(Math.random() * glyphs.length) | 0];
      }
    }

    var reach = width < 760 ? 110 : 140;
    ctx.lineWidth = 1;
    for (var i = 0; i < nodesNet.length; i++) {
      var a = nodesNet[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;
      for (var j = i + 1; j < nodesNet.length; j++) {
        var b = nodesNet[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var dist = Math.hypot(dx, dy);
        if (dist < reach) {
          ctx.strokeStyle = "rgba(140, 196, 214," + ((1 - dist / reach) * 0.28).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = "rgba(62, 224, 197, 0.9)";
    for (var n = 0; n < nodesNet.length; n++) {
      var node = nodesNet[n];
      ctx.beginPath();
      ctx.arc(node.x, node.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function start() {
    if (running || motion.matches) return;
    running = true;
    last = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(raf);
  }

  resize();
  start();

  motion.addEventListener("change", function () {
    if (motion.matches) {
      stop();
      ctx.clearRect(0, 0, width, height);
    } else {
      start();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 160);
  });
})();
