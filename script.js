(() => {
  "use strict";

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
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setNavOpen(false);
      }
    });
  }

  /* ---------------- Hero CTA focuses form ---------------- */
  const heroJoinBtn = document.querySelector("#hero-join-btn");
  const nameInput = document.querySelector("#full-name");
  if (heroJoinBtn && nameInput) {
    heroJoinBtn.addEventListener("click", () => {
      window.setTimeout(() => {
        nameInput.focus({ preventScroll: true });
      }, 450);
    });
  }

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

  /* ---------------- Accessible FAQ accordion ---------------- */
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (item) {
        item.classList.toggle("is-open", !isExpanded);
      }
    });
  });

  /* ---------------- Sign-up form validation ---------------- */
  const form = document.querySelector("#signup-form");
  const successBox = document.querySelector("#form-success");
  const successMsg = document.querySelector("#success-message");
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
    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", String(Boolean(message)));
    return message === "";
  }

  Object.keys(fields).forEach((key) => {
    const { input } = fields[key];
    input.addEventListener("blur", () => validateField(key));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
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
        if (!valid && !firstInvalid) {
          firstInvalid = fields[key].input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const studentName = fields.name.input.value.trim();
      const studentEmail = fields.email.input.value.trim().toLowerCase();

      successMsg.textContent = `Thanks, ${studentName}! We have saved your spot (demo mode) and would send the Day 1 starter pack and weekly schedule to ${studentEmail}.`;
      form.hidden = true;
      successBox.hidden = false;
      resetBtn.focus();
    });

    resetBtn.addEventListener("click", () => {
      form.reset();
      Object.keys(fields).forEach((key) => {
        fields[key].error.textContent = "";
        fields[key].input.setAttribute("aria-invalid", "false");
      });
      successBox.hidden = true;
      form.hidden = false;
      fields.name.input.focus();
    });
  }
})();
