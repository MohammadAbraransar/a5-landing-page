(() => {
  "use strict";

  /* ---------------- Scroll progress & active nav ---------------- */
  const progressLine = document.querySelector("#scroll-progress");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[data-nav]"));
  const sections = navLinks
    .map((link) => document.querySelector(`#${link.dataset.nav}`))
    .filter(Boolean);

  function updateScrollUI() {
    if (progressLine) {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
      progressLine.style.width = `${pct.toFixed(1)}%`;
    }

    let currentId = "";
    const marker = window.scrollY + 140;
    sections.forEach((sec) => {
      if (sec.offsetTop <= marker) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-current", link.dataset.nav === currentId);
    });
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Mobile navigation ---------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.querySelector("#primary-nav");

  function setNavOpen(open) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    primaryNav.classList.toggle("is-open", open);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNavOpen(false);
    });
  }

  /* ---------------- Hero CTA focuses form ---------------- */
  const heroJoinBtn = document.querySelector("#hero-join-btn");
  const nameInput = document.querySelector("#full-name");
  if (heroJoinBtn && nameInput) {
    heroJoinBtn.addEventListener("click", () => {
      window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
    });
  }

  /* ---------------- Interactive 84-day simulator ---------------- */
  const heatmapGrid = document.querySelector("#heatmap-grid");
  const inspector = document.querySelector("#heatmap-inspector");
  const streakPill = document.querySelector("#preview-streak-pill");
  const scrubber = document.querySelector("#day-scrubber");
  const scrubberReadout = document.querySelector("#scrubber-readout");
  const progressBar = document.querySelector("#preview-progress-bar");
  const progressWrap = document.querySelector("#preview-progressbar");
  const progressText = document.querySelector("#preview-progress-text");
  const progressPct = document.querySelector("#preview-progress-pct");
  const previewBadge = document.querySelector("#preview-badge");
  const previewNote = document.querySelector("#preview-note");
  const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));

  const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const DAY_TRACK = ["Python Task", "Python Task", "Python Task", "Python Task", "Python Review", "Interview Day", "Aptitude Set"];
  const WEEK_THEMES = [
    ["Week 1 · Setup & Syntax", "Variables, types, operators, and debugging your first errors cleanly."],
    ["Week 2 · Control Flow", "Conditionals, loops, pattern drills, and loop trace tables locked in."],
    ["Week 3 · Functions & Scope", "Reusable modules, scope rules, and recursion fundamentals mastered."],
    ["Week 4 · Lists & Strings", "Slicing, list comprehensions, and text-processing fluency complete."],
    ["Week 5 · Dicts & Sets", "Frequency maps, deduplication, and fast O(1) lookup habits built."],
    ["Week 6 · Files & Errors", "Safe CSV/JSON parsing, exceptions, and multi-file projects complete."],
    ["Week 7 · Object-Oriented Python", "Classes, __init__, and clean domain modeling practiced daily."],
    ["Week 8 · Pythonic Idioms", "Lambdas, enumerate, zip, generators, and custom sort keys mastered."],
    ["Week 9 · CLI Mini-Projects", "Habit tracker, expense parser, and quiz engine shipped!"],
    ["Week 10 · Testing & Quality", "Unit tests with pytest and edge-case thinking verified."],
    ["Week 11 · Big-O & Dry-Runs", "Time/space intuition and dry-run tracing ready for interviews."],
    ["Week 12 · Capstone & DSA Gate", "All 84 Python days complete! Week 13 Data Structures & Algorithms track unlocks."],
  ];

  let activeDayCount = 42;
  const cells = [];

  function formatDayCode(num) {
    return `D${String(num).padStart(3, "0")}`;
  }

  function renderHeatmap(doneCount) {
    const safeCount = Math.max(1, Math.min(84, doneCount));
    activeDayCount = safeCount;
    const pct = Math.round((safeCount / 84) * 100);
    const weekIdx = Math.floor((safeCount - 1) / 7);

    cells.forEach((cell, idx) => {
      const dayNum = idx + 1;
      cell.classList.toggle("is-done", dayNum <= safeCount);
      cell.classList.toggle("is-today", dayNum === safeCount);
    });

    if (scrubber) scrubber.value = String(safeCount);
    if (scrubberReadout) scrubberReadout.textContent = `${formatDayCode(safeCount)} · Week ${weekIdx + 1}`;
    if (streakPill) streakPill.innerHTML = `<span aria-hidden="true">&#9679;</span> ${safeCount}-day streak`;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (progressWrap) progressWrap.setAttribute("aria-valuenow", String(pct));
    if (progressText) progressText.textContent = `${safeCount} of 84 days completed`;
    if (progressPct) progressPct.textContent = `${pct}%`;

    const [badgeText, noteText] = WEEK_THEMES[weekIdx];
    if (previewBadge) previewBadge.textContent = badgeText;
    if (previewNote) previewNote.textContent = noteText;

    presetBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.day) === safeCount);
    });
  }

  if (heatmapGrid) {
    const frag = document.createDocumentFragment();
    for (let dayNum = 1; dayNum <= 84; dayNum += 1) {
      const dayIdx = (dayNum - 1) % 7;
      const weekNum = Math.floor((dayNum - 1) / 7) + 1;
      const code = formatDayCode(dayNum);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hm-cell";
      if (dayIdx === 5) btn.classList.add("is-sat");
      if (dayIdx === 6) btn.classList.add("is-sun");
      btn.setAttribute("aria-label", `${code}, Week ${weekNum} ${DAY_NAMES[dayIdx]}: ${DAY_TRACK[dayIdx]}`);

      const inspect = () => {
        if (!inspector) return;
        const status = dayNum <= activeDayCount ? "Completed" : "Upcoming";
        inspector.textContent = `${code} · Week ${weekNum} (${DAY_NAMES[dayIdx]}) — ${DAY_TRACK[dayIdx]} · ${status}`;
      };
      btn.addEventListener("mouseenter", inspect);
      btn.addEventListener("focus", inspect);
      btn.addEventListener("click", () => {
        renderHeatmap(dayNum);
        inspect();
      });

      cells.push(btn);
      frag.appendChild(btn);
    }
    heatmapGrid.appendChild(frag);
    renderHeatmap(42);
  }

  if (scrubber) {
    scrubber.addEventListener("input", () => {
      const val = Number(scrubber.value);
      renderHeatmap(val);
      if (inspector) {
        const dayIdx = (val - 1) % 7;
        const weekNum = Math.floor((val - 1) / 7) + 1;
        inspector.textContent = `${formatDayCode(val)} · Week ${weekNum} (${DAY_NAMES[dayIdx]}) — ${DAY_TRACK[dayIdx]} · Completed`;
      }
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = Number(btn.dataset.day);
      renderHeatmap(val);
      if (inspector) {
        inspector.textContent = `Simulated progress through ${formatDayCode(val)} (drag slider or click any tile).`;
      }
    });
  });

  /* ---------------- Curriculum phase tabs ---------------- */
  const tabs = Array.from(document.querySelectorAll(".phase-tab"));
  const panels = Array.from(document.querySelectorAll(".phase-panel"));

  function activateTab(selectedTab) {
    const targetId = selectedTab.getAttribute("aria-controls");
    tabs.forEach((tab) => {
      const active = tab === selectedTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    panels.forEach((panel) => {
      const active = panel.id === targetId;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  }

  tabs.forEach((tab, index) => {
    tab.setAttribute("tabindex", index === 0 ? "0" : "-1");
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      }
    });
  });

  /* ---------------- Interactive 7-day strip ---------------- */
  const dayBtns = Array.from(document.querySelectorAll(".calendar-strip .cal-item"));
  const dayDetailTitle = document.querySelector("#day-detail-title");
  const dayDetailTime = document.querySelector("#day-detail-time");
  const dayDetailDesc = document.querySelector("#day-detail-desc");
  const DAY_DETAILS = {
    mon: ["Monday · Core Concept Launch", "~75 min", "Watch the short topic breakdown, trace 2 worked examples, and complete that day's starter coding task before logging your streak."],
    tue: ["Tuesday · Guided Practice", "~75 min", "Solve 2–3 progressively harder exercises reinforcing Monday's concept, with edge-case prompts and mentor hint ladders."],
    wed: ["Wednesday · New Concept + Pattern", "~75 min", "Introduce the second core idea of the week and compare when to pick one Python idiom or data structure over another."],
    thu: ["Thursday · Applied Problem Set", "~75 min", "Combine the week's building blocks on a practical mini-challenge and verify clean readability and error handling."],
    fri: ["Friday · Weekly Review & Refactor", "~60 min", "Revisit tricky problems, clean up Mon–Thu code, and log any open questions ahead of Saturday's interview walkthrough."],
    sat: ["Saturday · Interview Day", "~90 min", "Explain your approach out loud in a mock technical interview, dry-run edge cases, and receive structured feedback on clarity and complexity."],
    sun: ["Sunday · Aptitude & Reset", "~90 min", "Complete a timed quantitative and logical reasoning set (percentages, probability, puzzles) and preview Monday's roadmap."],
  };

  dayBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dayBtns.forEach((b) => {
        b.classList.remove("is-selected");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-selected", "true");
      const info = DAY_DETAILS[btn.dataset.daykey];
      if (info && dayDetailTitle && dayDetailTime && dayDetailDesc) {
        dayDetailTitle.textContent = info[0];
        dayDetailTime.textContent = info[1];
        dayDetailDesc.textContent = info[2];
      }
    });
  });

  /* ---------------- Accessible FAQ accordion + search + expand all ---------------- */
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  const faqSearch = document.querySelector("#faq-search");
  const faqToggleAll = document.querySelector("#faq-toggle-all");
  const faqEmpty = document.querySelector("#faq-empty");

  function setFaqItemOpen(item, open) {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.setAttribute("aria-expanded", String(open));
    item.classList.toggle("is-open", open);
  }

  function updateToggleAllLabel() {
    if (!faqToggleAll) return;
    const visibleItems = faqItems.filter((item) => !item.hidden);
    const allOpen = visibleItems.length > 0 && visibleItems.every((item) => item.classList.contains("is-open"));
    faqToggleAll.textContent = allOpen ? "Collapse all" : "Expand all";
  }

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      if (item) setFaqItemOpen(item, !isExpanded);
      updateToggleAllLabel();
    });
  });

  if (faqToggleAll) {
    faqToggleAll.addEventListener("click", () => {
      const visibleItems = faqItems.filter((item) => !item.hidden);
      const shouldOpen = !visibleItems.every((item) => item.classList.contains("is-open"));
      visibleItems.forEach((item) => setFaqItemOpen(item, shouldOpen));
      updateToggleAllLabel();
    });
  }

  if (faqSearch) {
    faqSearch.addEventListener("input", () => {
      const q = faqSearch.value.trim().toLowerCase();
      let shown = 0;
      faqItems.forEach((item) => {
        const text = item.textContent.toLowerCase();
        const match = !q || text.includes(q);
        item.hidden = !match;
        if (match) shown += 1;
      });
      if (faqEmpty) faqEmpty.hidden = shown > 0;
      updateToggleAllLabel();
    });
  }

  /* ---------------- Sign-up form validation ---------------- */
  const form = document.querySelector("#signup-form");
  const successBox = document.querySelector("#form-success");
  const successMsg = document.querySelector("#success-message");
  const successSummary = document.querySelector("#success-summary");
  const resetBtn = document.querySelector("#reset-form-btn");

  const fields = {
    name: {
      input: document.querySelector("#full-name"),
      error: document.querySelector("#name-error"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your full name.";
        if (trimmed.length < 2) return "Name must be at least 2 characters.";
        if (!/^[a-zA-Z][a-zA-Z\s.'-]*$/.test(trimmed)) {
          return "Please use letters and spaces only.";
        }
        return "";
      },
    },
    email: {
      input: document.querySelector("#email"),
      error: document.querySelector("#email-error"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your email address.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
          return "Please enter a valid email address (e.g. name@example.com).";
        }
        return "";
      },
    },
    phone: {
      input: document.querySelector("#phone"),
      error: document.querySelector("#phone-error"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your phone number.";
        const digits = trimmed.replace(/\D/g, "");
        const isTenDigit = digits.length === 10;
        const isIndianWithCode = digits.length === 12 && digits.startsWith("91");
        if (!isTenDigit && !isIndianWithCode) {
          return "Enter a valid 10-digit mobile number (with or without +91).";
        }
        return "";
      },
    },
  };

  function validateField(key) {
    const field = fields[key];
    const message = field.validate(field.input.value);
    const wrap = field.input.closest(".input-wrap");
    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", String(Boolean(message)));
    if (wrap) {
      wrap.classList.toggle("is-valid", message === "" && field.input.value.trim() !== "");
    }
    return message === "";
  }

  Object.keys(fields).forEach((key) => {
    const { input } = fields[key];
    input.addEventListener("blur", () => validateField(key));
    input.addEventListener("input", () => {
      const wrap = input.closest(".input-wrap");
      if (input.getAttribute("aria-invalid") === "true" || (wrap && wrap.classList.contains("is-valid"))) {
        validateField(key);
      } else if (fields[key].validate(input.value) === "") {
        validateField(key);
      }
    });
  });

  if (form && successBox && successMsg && resetBtn) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;

      Object.keys(fields).forEach((key) => {
        const valid = validateField(key);
        if (!valid && !firstInvalid) firstInvalid = fields[key].input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const studentName = fields.name.input.value.trim();
      const studentEmail = fields.email.input.value.trim().toLowerCase();
      const studentPhone = fields.phone.input.value.trim();

      successMsg.textContent = `Welcome aboard, ${studentName}! Your demo onboarding pass is ready.`;
      if (successSummary) {
        successSummary.replaceChildren();
        const lines = [
          ["Email: ", studentEmail],
          ["Phone: ", studentPhone],
          ["Roadmap: ", "12-Week Python (D001–D084) → DSA (Week 13+)"],
        ];
        lines.forEach(([label, val], idx) => {
          const strong = document.createElement("strong");
          strong.textContent = label;
          successSummary.appendChild(strong);
          successSummary.appendChild(document.createTextNode(val));
          if (idx < lines.length - 1) successSummary.appendChild(document.createElement("br"));
        });
      }
      form.hidden = true;
      successBox.hidden = false;
      resetBtn.focus();
    });

    resetBtn.addEventListener("click", () => {
      form.reset();
      Object.keys(fields).forEach((key) => {
        fields[key].error.textContent = "";
        fields[key].input.setAttribute("aria-invalid", "false");
        const wrap = fields[key].input.closest(".input-wrap");
        if (wrap) wrap.classList.remove("is-valid");
      });
      successBox.hidden = true;
      form.hidden = false;
      fields.name.input.focus();
    });
  }
})();
