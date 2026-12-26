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

      successMsg.textContent = `Welcome, ${studentName}! Your input passed validation (this front-end form does not transmit or store registrations on a server).`;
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
      lastEnrolledLead = { name: studentName, email: studentEmail, phone: studentPhone };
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

  /* ---------------- Student Portal Auth (Sign In / Create Account) ---------------- */
  const ACCOUNTS_KEY = "consistency_portal_accounts_v1";
  const SESSION_KEY = "consistency_portal_session_v1";
  const authModal = document.querySelector("#auth-modal");
  const navAuthSlot = document.querySelector("#nav-auth-slot");
  const closeAuthBtn = document.querySelector("#close-auth-btn");
  const authTabLogin = document.querySelector("#auth-tab-login");
  const authTabRegister = document.querySelector("#auth-tab-register");
  const portalLoginForm = document.querySelector("#portal-login-form");
  const portalRegisterForm = document.querySelector("#portal-register-form");
  const portalLoginError = document.querySelector("#portal-login-error");
  const portalRegError = document.querySelector("#portal-reg-error");
  const enrollToPortalBtn = document.querySelector("#enroll-to-portal-btn");
  let lastEnrolledLead = null;

  function loadAccounts() {
    try {
      return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveAccounts(list) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  }

  function getSessionEmail() {
    return localStorage.getItem(SESSION_KEY) || "";
  }

  function randomSaltHex() {
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function fallbackSha256(str) {
    // Compact synchronous SHA-256 fallback for non-secure file:// contexts
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const buf = new Uint8Array(paddedLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);
    let [h0, h1, h2, h3, h4, h5, h6, h7] = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const w = new Uint32Array(64);
    for (let i = 0; i < paddedLen; i += 64) {
      for (let t = 0; t < 16; t += 1) w[t] = view.getUint32(i + t * 4, false);
      for (let t = 16; t < 64; t += 1) {
        const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7];
      for (let t = 0; t < 64; t += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  async function hashPassword(saltHex, password) {
    const payload = `${saltHex}:${password}`;
    if (window.crypto && window.crypto.subtle) {
      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    return fallbackSha256(payload);
  }

  function getActiveAccount() {
    const email = getSessionEmail();
    if (!email) return null;
    return loadAccounts().find((a) => a.email === email) || null;
  }

  function syncActiveUserProgress(dayCount) {
    const account = getActiveAccount();
    if (!account) return;
    const accounts = loadAccounts().map((a) =>
      a.email === account.email ? { ...a, dayProgress: dayCount } : a
    );
    saveAccounts(accounts);
    renderAuthSlot();
  }

  function setAuthMode(mode) {
    const isLogin = mode === "login";
    if (authTabLogin) {
      authTabLogin.classList.toggle("is-active", isLogin);
      authTabLogin.setAttribute("aria-selected", String(isLogin));
    }
    if (authTabRegister) {
      authTabRegister.classList.toggle("is-active", !isLogin);
      authTabRegister.setAttribute("aria-selected", String(!isLogin));
    }
    if (portalLoginForm) portalLoginForm.hidden = !isLogin;
    if (portalRegisterForm) portalRegisterForm.hidden = isLogin;
    if (portalLoginError) portalLoginError.textContent = "";
    if (portalRegError) portalRegError.textContent = "";
  }

  function openAuthModal(mode = "login", prefill = null) {
    if (!authModal) return;
    setAuthMode(mode);
    if (prefill && mode === "register") {
      const rn = document.querySelector("#reg-name");
      const re = document.querySelector("#reg-email");
      const rp = document.querySelector("#reg-phone");
      if (rn) rn.value = prefill.name || "";
      if (re) re.value = prefill.email || "";
      if (rp) rp.value = prefill.phone || "";
    }
    authModal.hidden = false;
    const targetInput = document.querySelector(mode === "login" ? "#login-email" : "#reg-password");
    if (targetInput) targetInput.focus();
  }

  function closeAuthModal() {
    if (authModal) authModal.hidden = true;
  }

  function renderAuthSlot() {
    if (!navAuthSlot) return;
    navAuthSlot.replaceChildren();
    const account = getActiveAccount();
    if (!account) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "open-auth-btn";
      btn.className = "btn btn-ghost btn-sm nav-signin-btn";
      btn.textContent = "Sign in";
      btn.addEventListener("click", () => {
        setNavOpen(false);
        openAuthModal("login");
      });
      navAuthSlot.appendChild(btn);
      return;
    }

    const pill = document.createElement("div");
    pill.className = "user-pill";

    const avatar = document.createElement("span");
    avatar.className = "user-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = account.name.charAt(0).toUpperCase();

    const firstName = account.name.split(/\s+/)[0];
    const label = document.createElement("span");
    label.textContent = `${firstName} · ${formatDayCode(account.dayProgress || 1)}`;

    const outBtn = document.createElement("button");
    outBtn.type = "button";
    outBtn.className = "user-signout";
    outBtn.textContent = "Sign out";
    outBtn.addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      renderAuthSlot();
    });

    pill.append(avatar, label, outBtn);
    navAuthSlot.appendChild(pill);
  }

  // Hook day changes into active portal account
  if (heatmapGrid) {
    cells.forEach((btn, idx) => {
      btn.addEventListener("click", () => syncActiveUserProgress(idx + 1));
    });
  }
  if (scrubber) {
    scrubber.addEventListener("change", () => syncActiveUserProgress(Number(scrubber.value)));
  }
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => syncActiveUserProgress(Number(btn.dataset.day)));
  });

  if (authTabLogin) authTabLogin.addEventListener("click", () => setAuthMode("login"));
  if (authTabRegister) authTabRegister.addEventListener("click", () => setAuthMode("register"));
  if (closeAuthBtn) closeAuthBtn.addEventListener("click", closeAuthModal);
  if (authModal) {
    authModal.addEventListener("click", (e) => {
      if (e.target === authModal) closeAuthModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && authModal && !authModal.hidden) closeAuthModal();
  });

  if (enrollToPortalBtn) {
    enrollToPortalBtn.addEventListener("click", () => openAuthModal("register", lastEnrolledLead));
  }

  if (portalRegisterForm) {
    portalRegisterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.querySelector("#reg-name").value.trim();
      const email = document.querySelector("#reg-email").value.trim().toLowerCase();
      const phone = document.querySelector("#reg-phone").value.trim();
      const password = document.querySelector("#reg-password").value;

      const nameErr = fields.name.validate(name);
      if (nameErr) { portalRegError.textContent = nameErr; return; }
      const emailErr = fields.email.validate(email);
      if (emailErr) { portalRegError.textContent = emailErr; return; }
      const phoneErr = fields.phone.validate(phone);
      if (phoneErr) { portalRegError.textContent = phoneErr; return; }
      if (!password || password.length < 6) {
        portalRegError.textContent = "Password must be at least 6 characters.";
        return;
      }

      const accounts = loadAccounts();
      if (accounts.some((a) => a.email === email)) {
        portalRegError.textContent = "An account with this email already exists. Try Sign in.";
        return;
      }

      const salt = randomSaltHex();
      const hash = await hashPassword(salt, password);
      const startDay = activeDayCount || 1;
      accounts.push({ name, email, phone, salt, hash, dayProgress: startDay, createdAt: new Date().toISOString() });
      saveAccounts(accounts);
      localStorage.setItem(SESSION_KEY, email);
      portalRegisterForm.reset();
      portalRegError.textContent = "";
      renderAuthSlot();
      closeAuthModal();
    });
  }

  if (portalLoginForm) {
    portalLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.querySelector("#login-email").value.trim().toLowerCase();
      const password = document.querySelector("#login-password").value;
      if (!email || !password) {
        portalLoginError.textContent = "Enter both email and password.";
        return;
      }
      const account = loadAccounts().find((a) => a.email === email);
      if (!account) {
        portalLoginError.textContent = "Invalid email or password.";
        return;
      }
      const candidateHash = await hashPassword(account.salt, password);
      if (candidateHash !== account.hash) {
        portalLoginError.textContent = "Invalid email or password.";
        return;
      }
      localStorage.setItem(SESSION_KEY, email);
      portalLoginForm.reset();
      portalLoginError.textContent = "";
      renderHeatmap(account.dayProgress || 1);
      renderAuthSlot();
      closeAuthModal();
    });
  }

  const existingAccount = getActiveAccount();
  if (existingAccount && existingAccount.dayProgress) {
    renderHeatmap(existingAccount.dayProgress);
  }
  renderAuthSlot();
})();
