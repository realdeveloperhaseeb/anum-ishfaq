/* ====================================================================
   Anum Ishfaq — Portfolio interactions
==================================================================== */
(function () {
  "use strict";

  /* ---------- Year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar scroll state + progress ---------- */
  var nav = document.getElementById("nav");
  var progress = document.getElementById("scrollProgress");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("scrolled", y > 30);
    if (toTop) toTop.classList.toggle("show", y > 500);

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  function closeMenu() {
    if (!links) return;
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("section[id]"));
  var navAnchors = links ? Array.prototype.slice.call(links.querySelectorAll("a")) : [];
  function setActive() {
    var pos = window.scrollY + 140;
    var current = "";
    sections.forEach(function (s) {
      if (pos >= s.offsetTop) current = s.id;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll(".stat__num");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-target"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Carousel ---------- */
  (function () {
    var track = document.getElementById("carouselTrack");
    var prev = document.getElementById("carPrev");
    var next = document.getElementById("carNext");
    var dotsWrap = document.getElementById("carDots");
    if (!track) return;

    var slides = Array.prototype.slice.call(track.children);
    var total = slides.length;
    var index = 0;
    var timer = null;

    function perView() {
      if (window.innerWidth <= 760) return 1;
      if (window.innerWidth <= 980) return 2;
      return 3;
    }

    function maxIndex() { return Math.max(0, total - perView()); }

    function build() {
      dotsWrap.innerHTML = "";
      var count = maxIndex() + 1;
      for (var i = 0; i < count; i++) {
        var b = document.createElement("button");
        b.setAttribute("aria-label", "Go to slide " + (i + 1));
        (function (i) { b.addEventListener("click", function () { go(i); }); })(i);
        dotsWrap.appendChild(b);
      }
    }

    function update() {
      var pv = perView();
      var slideW = 100 / pv;
      track.style.transform = "translateX(-" + index * slideW + "%)";
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i >= index && i < index + pv);
      });
      Array.prototype.slice.call(dotsWrap.children).forEach(function (d, i) {
        d.classList.toggle("active", i === index);
      });
    }

    function go(i) {
      var m = maxIndex();
      index = i < 0 ? m : i > m ? 0 : i;
      update();
    }

    function nextSlide() { go(index + 1); }
    function prevSlide() { go(index - 1); }

    if (next) next.addEventListener("click", function () { nextSlide(); restart(); });
    if (prev) prev.addEventListener("click", function () { prevSlide(); restart(); });

    function start() { timer = setInterval(nextSlide, 4500); }
    function restart() { clearInterval(timer); start(); }

    var car = document.getElementById("carousel");
    if (car) {
      car.addEventListener("mouseenter", function () { clearInterval(timer); });
      car.addEventListener("mouseleave", start);
    }

    /* Touch swipe */
    var startX = 0, dx = 0, dragging = false;
    track.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; dragging = true; clearInterval(timer); }, { passive: true });
    track.addEventListener("touchmove", function (e) { if (dragging) dx = e.touches[0].clientX - startX; }, { passive: true });
    track.addEventListener("touchend", function () {
      if (Math.abs(dx) > 50) { dx < 0 ? nextSlide() : prevSlide(); }
      dragging = false; dx = 0; start();
    });

    var resizeT;
    window.addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { if (index > maxIndex()) index = maxIndex(); build(); update(); }, 150);
    });

    build(); update(); start();
  })();

  /* ---------- Portfolio tabs ---------- */
  (function () {
    var tabs = document.querySelectorAll(".tab");
    var items = document.querySelectorAll(".work-item");
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("is-active"); t.setAttribute("aria-selected", "false"); });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        var f = tab.getAttribute("data-filter");

        items.forEach(function (it) {
          var match = f === "all" || it.getAttribute("data-cat") === f;
          it.classList.toggle("hide", !match);
          if (match) {
            it.classList.remove("in");
            void it.offsetWidth; // reflow to restart animation
            it.classList.add("in");
          }
        });
      });
    });
  })();

  /* ---------- Accordions (process + faq) ---------- */
  (function () {
    var accordions = document.querySelectorAll(".accordion");
    accordions.forEach(function (acc) {
      var items = acc.querySelectorAll(".acc-item");
      items.forEach(function (item) {
        var head = item.querySelector(".acc-head");
        var body = item.querySelector(".acc-body");

        // init open state
        if (item.classList.contains("is-open")) body.style.maxHeight = body.scrollHeight + "px";

        head.addEventListener("click", function () {
          var isOpen = item.classList.contains("is-open");
          // close siblings (single-open behaviour)
          items.forEach(function (other) {
            if (other !== item) {
              other.classList.remove("is-open");
              other.querySelector(".acc-body").style.maxHeight = null;
              other.querySelector(".acc-head").setAttribute("aria-expanded", "false");
            }
          });
          if (isOpen) {
            item.classList.remove("is-open");
            body.style.maxHeight = null;
            head.setAttribute("aria-expanded", "false");
          } else {
            item.classList.add("is-open");
            body.style.maxHeight = body.scrollHeight + "px";
            head.setAttribute("aria-expanded", "true");
          }
        });
      });

      // recalc open heights on resize
      window.addEventListener("resize", function () {
        acc.querySelectorAll(".acc-item.is-open .acc-body").forEach(function (b) {
          b.style.maxHeight = b.scrollHeight + "px";
        });
      });
    });
  })();

  /* ---------- Lightbox (full portfolio) ---------- */
  (function () {
    var lb = document.getElementById("lightbox");
    if (!lb) return;
    var figs = Array.prototype.slice.call(document.querySelectorAll(".mfig"));
    var img = document.getElementById("lbImg");
    var caption = document.getElementById("lbCaption");
    var stage = document.getElementById("lbStage");
    var btnClose = document.getElementById("lbClose");
    var btnPrev = document.getElementById("lbPrev");
    var btnNext = document.getElementById("lbNext");
    var current = 0;

    function show(i) {
      current = (i + figs.length) % figs.length;
      var fig = figs[current];
      var src = fig.querySelector("img").getAttribute("src");
      var title = fig.getAttribute("data-title") || "";
      img.setAttribute("src", src);
      img.setAttribute("alt", title);
      caption.innerHTML = title + " <span>· " + (current + 1) + " / " + figs.length + "</span>";
      if (stage) stage.scrollTop = 0;
    }

    function open(i) {
      show(i);
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    figs.forEach(function (fig, i) {
      fig.addEventListener("click", function () { open(i); });
    });

    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { show(current - 1); });
    btnNext.addEventListener("click", function () { show(current + 1); });

    // click backdrop (not the image/controls) closes
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target === stage) close();
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
    });
  })();

})();
