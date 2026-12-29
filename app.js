(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ─── 1. Footer Year & Scroll Progress Bar ─── */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const scrollMeter = document.getElementById("scrollMeter");
  const updateScrollMeter = () => {
    if (!scrollMeter) return;
    const max =
      document.documentElement.scrollHeight - window.innerHeight || 1;
    const ratio = Math.max(0, Math.min(1, window.scrollY / max));
    scrollMeter.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  /* ─── 2. Paper ↔ Dark Mode Toggle ─── */
  const modeToggleBtn = document.getElementById("modeToggleBtn");
  const modeToggleLabel = document.getElementById("modeToggleLabel");

  const syncModeUI = (mode) => {
    const normalized = mode === "dark" ? "dark" : "paper";
    const isDark = normalized === "dark";
    document.documentElement.dataset.mode = normalized;
    modeToggleBtn?.setAttribute("aria-pressed", String(isDark));
    if (modeToggleLabel) {
      modeToggleLabel.textContent = isDark ? "Paper" : "Dark";
    }
  };

  syncModeUI(document.documentElement.dataset.mode || "paper");

  modeToggleBtn?.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.mode === "dark" ? "paper" : "dark";
    syncModeUI(next);
    try {
      localStorage.setItem("hs_sheet_mode", next);
    } catch {
      /* ignore storage restrictions */
    }
  });

  /* ─── 3. Mobile Navigation Drawer ─── */
  const navLinks = document.getElementById("navLinks");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const menuBtnLabel = mobileMenuBtn?.querySelector(".menu-btn-label");

  if (mobileMenuBtn && navLinks) {
    const setMenuOpen = (open) => {
      navLinks.classList.toggle("is-open", open);
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      mobileMenuBtn.setAttribute(
        "aria-label",
        open ? "Close navigation menu" : "Open navigation menu",
      );
      if (menuBtnLabel) menuBtnLabel.textContent = open ? "Close" : "Menu";
    };

    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenuOpen(!navLinks.classList.contains("is-open"));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(e.target) &&
        !mobileMenuBtn.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("is-open")) {
        setMenuOpen(false);
        mobileMenuBtn.focus();
      }
    });
  }

  /* ─── 4. Active Section Nav Highlight (rAF-throttled) ─── */
  const navAnchors = [...document.querySelectorAll('#navLinks a[href^="#"]')];
  const navSections = navAnchors
    .map((a) => ({
      link: a,
      section: document.querySelector(a.getAttribute("href")),
    }))
    .filter((item) => item.section);

  const syncActiveNav = () => {
    updateScrollMeter();
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 40;
    let active = null;
    if (atBottom) {
      active = navSections[navSections.length - 1]?.link || null;
    } else {
      for (const { link, section } of navSections) {
        if (section.getBoundingClientRect().top <= 140) active = link;
      }
    }
    navAnchors.forEach((a) => a.classList.toggle("active", a === active));
  };

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        syncActiveNav();
        scrollTicking = false;
      });
    },
    { passive: true },
  );
  syncActiveNav();

  /* ─── 5. Scroll Reveal ─── */
  const revealEls = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" },
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ─── 6. Production Impact: Before / After Switch ─── */
  const benchmarkList = document.getElementById("benchmarkList");
  const benchButtons = document.querySelectorAll(".bench-btn");

  const setBenchmarkMode = (mode) => {
    if (!benchmarkList) return;
    benchmarkList.dataset.benchState = mode;

    benchButtons.forEach((btn) => {
      const isActive = btn.dataset.mode === mode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const attr = mode === "legacy" ? "leg" : "opt";
    benchmarkList
      .querySelectorAll(".proof-num, .proof-delta, .bench-state-label")
      .forEach((el) => {
        const nextText = el.dataset[attr];
        if (nextText) el.textContent = nextText;
      });
  };

  benchButtons.forEach((btn) => {
    btn.addEventListener("click", () => setBenchmarkMode(btn.dataset.mode));
  });

  /* ─── 7. Services Inquiry Pre-Fill & Contact Form (Web3Forms) ─── */
  const WEB3FORMS_KEY = "07a1fe73-1e33-49b1-b27e-55366876f37a";
  const contactForm = document.getElementById("contactForm");
  const contactService = document.getElementById("contactService");
  const contactName = document.getElementById("contactName");
  const contactSubmit = document.getElementById("contactSubmit");
  const formStatus = document.getElementById("formStatus");
  const whatsappCta = document.getElementById("whatsappCta");
  const emailCta = document.getElementById("emailCta");

  const syncContactLinks = (service) => {
    const waText = `Hi Hosam, I'm interested in: ${service}.`;
    if (whatsappCta) {
      whatsappCta.href = `https://wa.me/201092155992?text=${encodeURIComponent(waText)}`;
    }
    if (emailCta) {
      emailCta.href = `mailto:semryhosam@gmail.com?subject=${encodeURIComponent(`${service} Inquiry`)}`;
    }
  };

  document.querySelectorAll(".service-inquire").forEach((link) => {
    link.addEventListener("click", () => {
      const service = link.dataset.service;
      if (contactService && service) {
        contactService.value = service;
        syncContactLinks(service);
      }
      setTimeout(() => contactName?.focus({ preventScroll: true }), 420);
    });
  });

  contactService?.addEventListener("change", () =>
    syncContactLinks(contactService.value),
  );

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm));
    if (data.botcheck) return;

    contactSubmit.disabled = true;
    formStatus.className = "form-status";
    formStatus.textContent = "Sending message...";

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `${data.service} Inquiry — ${data.name}`,
          from_name: data.name,
          replyto: data.email,
          name: data.name,
          email: data.email,
          service: data.service,
          message: data.message,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        formStatus.className = "form-status success";
        formStatus.textContent = "Message sent! I'll get back to you soon.";
        contactForm.reset();
        if (contactService) syncContactLinks(contactService.value);
      } else {
        throw new Error(result.message || "Failed to send");
      }
    } catch {
      formStatus.className = "form-status error";
      formStatus.textContent =
        "Couldn't send right now — please reach out via Email or WhatsApp.";
    } finally {
      contactSubmit.disabled = false;
    }
  });
})();
