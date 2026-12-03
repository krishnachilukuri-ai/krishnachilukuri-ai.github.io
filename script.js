(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Typewriter in the hero ---------- */
  var words = [
    "AI systems.",
    "LLM platforms.",
    "cloud infrastructure.",
    "things people use."
  ];
  var typedEl = document.getElementById("typedWord");

  function typeLoop(wordIndex, charIndex, deleting) {
    var word = words[wordIndex];
    if (!deleting) {
      typedEl.textContent = word.slice(0, charIndex + 1);
      if (charIndex + 1 === word.length) {
        return setTimeout(function () { typeLoop(wordIndex, charIndex + 1, true); }, 1800);
      }
      return setTimeout(function () { typeLoop(wordIndex, charIndex + 1, false); }, 90);
    } else {
      typedEl.textContent = word.slice(0, charIndex - 1);
      if (charIndex - 1 === 0) {
        var next = (wordIndex + 1) % words.length;
        return setTimeout(function () { typeLoop(next, 0, false); }, 400);
      }
      return setTimeout(function () { typeLoop(wordIndex, charIndex - 1, true); }, 45);
    }
  }

  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = words[0];
    } else {
      typeLoop(0, 0, false);
    }
  }

  /* ---------- 2. Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("isVisible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("isVisible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + "ms";
      revealObserver.observe(el);
    });
  }

  /* ---------- 3. Count-up stats ---------- */
  var statEls = document.querySelectorAll(".statNumber");

  function countUp(el) {
    var target = parseInt(el.getAttribute("data-target"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1600;
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    statEls.forEach(function (el) {
      el.textContent = el.getAttribute("data-target") + (el.getAttribute("data-suffix") || "");
    });
  } else if ("IntersectionObserver" in window) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statEls.forEach(function (el) { statObserver.observe(el); });
  }

  /* ---------- 4. Sticky journey: swap chapter as steps scroll past ---------- */
  var steps = document.querySelectorAll(".step");
  var journeyTitle = document.getElementById("journeyTitle");
  var chapterCount = document.getElementById("chapterCount");
  var dots = document.querySelectorAll("#chapterDots .dot");
  var currentStep = -1;

  function setChapter(index) {
    if (index === currentStep) return;
    currentStep = index;
    var step = steps[index];

    steps.forEach(function (s, i) { s.classList.toggle("active", i === index); });
    dots.forEach(function (d, i) { d.classList.toggle("active", i === index); });

    if (reduceMotion) {
      journeyTitle.textContent = step.getAttribute("data-title");
      chapterCount.textContent = step.getAttribute("data-count");
      return;
    }

    journeyTitle.classList.add("swap");
    setTimeout(function () {
      journeyTitle.textContent = step.getAttribute("data-title");
      chapterCount.textContent = step.getAttribute("data-count");
      journeyTitle.classList.remove("swap");
    }, 300);
  }

  if ("IntersectionObserver" in window && steps.length) {
    var stepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setChapter(Array.prototype.indexOf.call(steps, entry.target));
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    steps.forEach(function (s) { stepObserver.observe(s); });
  }

  /* ---------- 5. Scroll progress, nav state, hero parallax ---------- */
  var progressBar = document.getElementById("progressBar");
  var nav = document.getElementById("nav");
  var orbs = document.querySelectorAll(".heroOrb");
  var ticking = false;

  function onScroll() {
    var scrollTop = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + "%";

    nav.classList.toggle("scrolled", scrollTop > 40);

    if (!reduceMotion) {
      orbs.forEach(function (orb, i) {
        var speed = (i + 1) * 0.08;
        orb.style.translate = "0 " + (scrollTop * speed) + "px";
      });
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------- 6. Cursor glow (pointer devices only) ---------- */
  var cursorGlow = document.getElementById("cursorGlow");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover && !reduceMotion) {
    var glowX = 0, glowY = 0, targetX = 0, targetY = 0;

    window.addEventListener("mousemove", function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      cursorGlow.style.opacity = "1";
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      cursorGlow.style.opacity = "0";
    });

    (function glowLoop() {
      glowX += (targetX - glowX) * 0.12;
      glowY += (targetY - glowY) * 0.12;
      cursorGlow.style.transform = "translate(" + glowX + "px, " + glowY + "px)";
      requestAnimationFrame(glowLoop);
    })();
  } else if (cursorGlow) {
    cursorGlow.style.display = "none";
  }

  /* ---------- 7. 3D tilt and spotlight on project cards ---------- */
  if (canHover && !reduceMotion) {
    document.querySelectorAll(".tiltCard").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var rx = ((y / rect.height) - 0.5) * -8;
        var ry = ((x / rect.width) - 0.5) * 8;

        card.style.setProperty("--rx", rx.toFixed(2) + "deg");
        card.style.setProperty("--ry", ry.toFixed(2) + "deg");
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
      });

      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }
})();
