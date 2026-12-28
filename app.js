(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ─── 1. Footer Year & Top Scroll Progress Hairline ─── */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const scrollMeter = document.getElementById("scrollMeter");
  const updateScrollMeter = () => {
    if (!scrollMeter) return;
    const max =
      document.documentElement.scrollHeight - window.innerHeight || 1;
    const pct = Math.max(0, Math.min(100, (window.scrollY / max) * 100));
    scrollMeter.style.width = `${pct.toFixed(2)}%`;
  };

  /* ─── 2. Paper ↔ Cyanotype Blueprint Full-Page Toggle ─── */
  const modeToggleBtn = document.getElementById("modeToggleBtn");
  const modeToggleLabel = document.getElementById("modeToggleLabel");

  const syncModeUI = (mode) => {
    const isBlueprint = mode === "blueprint";
    document.documentElement.dataset.mode = mode;
    modeToggleBtn?.setAttribute("aria-pressed", String(isBlueprint));
    if (modeToggleLabel) {
      modeToggleLabel.textContent = isBlueprint ? "Paper" : "Blueprint";
    }
  };

  syncModeUI(document.documentElement.dataset.mode || "paper");

  modeToggleBtn?.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.mode === "blueprint"
        ? "paper"
        : "blueprint";
    syncModeUI(next);
    try {
      localStorage.setItem("hs_sheet_mode", next);
    } catch {
      /* ignore storage restrictions */
    }
  });

  /* ─── 3. High-Contrast Mobile Navigation Drawer ─── */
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

  /* ─── 4. Active Section Nav Highlight ─── */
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
      const threshold = window.scrollY + 140;
      for (const { link, section } of navSections) {
        if (section.offsetTop <= threshold) active = link;
      }
    }
    navAnchors.forEach((a) => a.classList.toggle("active", a === active));
  };

  window.addEventListener("scroll", syncActiveNav, { passive: true });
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

  /* ─── 6. Interactive Hero X-Ray Blueprint Lens ─── */
  const xrayStage = document.getElementById("xrayStage");
  const xrayCoords = document.getElementById("xrayCoords");

  if (xrayStage) {
    let targetX = 44;
    let targetY = 56;
    let currX = 44;
    let currY = 56;
    let targetR = 112;
    let currR = 112;
    let pointerInside = false;
    let t = 0;

    const getBaseRadius = () => {
      const w = xrayStage.clientWidth || 440;
      return Math.max(76, Math.min(122, Math.round(w * 0.255)));
    };

    const setFromClient = (clientX, clientY) => {
      const rect = xrayStage.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * 100;
      const py = ((clientY - rect.top) / rect.height) * 100;
      targetX = Math.max(8, Math.min(92, px));
      targetY = Math.max(8, Math.min(92, py));
    };

    xrayStage.addEventListener("pointerenter", (e) => {
      pointerInside = true;
      targetR = getBaseRadius() + 10;
      setFromClient(e.clientX, e.clientY);
    });

    xrayStage.addEventListener("pointermove", (e) => {
      pointerInside = true;
      setFromClient(e.clientX, e.clientY);
    });

    xrayStage.addEventListener("pointerdown", (e) => {
      pointerInside = true;
      targetR = getBaseRadius() + 26;
      setFromClient(e.clientX, e.clientY);
    });

    window.addEventListener("pointerup", () => {
      targetR = pointerInside ? getBaseRadius() + 10 : getBaseRadius();
    });

    xrayStage.addEventListener("pointerleave", () => {
      pointerInside = false;
      targetR = getBaseRadius();
    });

    const tickLens = () => {
      if (!pointerInside && !prefersReducedMotion) {
        t += 0.011;
        targetX = 46 + Math.cos(t) * 20;
        targetY = 54 + Math.sin(t * 1.25) * 18;
        targetR = getBaseRadius();
      }

      const ease = prefersReducedMotion ? 1 : 0.14;
      currX += (targetX - currX) * ease;
      currY += (targetY - currY) * ease;
      currR += (targetR - currR) * 0.14;

      xrayStage.style.setProperty("--lens-x", `${currX.toFixed(2)}%`);
      xrayStage.style.setProperty("--lens-y", `${currY.toFixed(2)}%`);
      xrayStage.style.setProperty("--lens-r", `${currR.toFixed(1)}px`);

      if (xrayCoords) {
        xrayCoords.textContent = `X:${String(Math.round(currX)).padStart(2, "0")} Y:${String(Math.round(currY)).padStart(2, "0")}`;
      }

      requestAnimationFrame(tickLens);
    };

    targetR = getBaseRadius();
    currR = targetR;
    requestAnimationFrame(tickLens);
  }

  /* ─── 7. Interactive 14-Tenant Circuit Breaker Bus ─── */
  const breakerBus = document.getElementById("breakerBus");
  const breakerStatus = document.getElementById("breakerStatus");
  const breakerResetBtn = document.getElementById("breakerResetBtn");

  if (breakerBus) {
    const tripped = new Set();

    const syncBreakerStatus = () => {
      if (!breakerStatus) return;
      const count = tripped.size;
      if (count === 0) {
        breakerStatus.textContent = "14 / 14 TENANTS ONLINE · ZERO CASCADE";
        breakerStatus.classList.remove("has-trip");
      } else {
        const list = [...tripped].sort().join(", ");
        breakerStatus.textContent = `${14 - count} / 14 ONLINE · ${count} ISOLATED (${list})`;
        breakerStatus.classList.add("has-trip");
      }
    };

    for (let i = 1; i <= 14; i++) {
      const id = `T${String(i).padStart(2, "0")}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tenant-switch";
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", `Toggle circuit breaker for tenant ${id}`);
      btn.innerHTML = `<span class="tenant-led" aria-hidden="true"></span><span>${id}</span>`;

      btn.addEventListener("click", () => {
        if (tripped.has(id)) {
          tripped.delete(id);
          btn.classList.remove("is-tripped");
          btn.setAttribute("aria-pressed", "false");
        } else {
          tripped.add(id);
          btn.classList.add("is-tripped");
          btn.setAttribute("aria-pressed", "true");
        }
        syncBreakerStatus();
      });

      breakerBus.appendChild(btn);
    }

    breakerResetBtn?.addEventListener("click", () => {
      tripped.clear();
      breakerBus.querySelectorAll(".tenant-switch").forEach((b) => {
        b.classList.remove("is-tripped");
        b.setAttribute("aria-pressed", "false");
      });
      syncBreakerStatus();
    });
  }

  /* ─── 8. Skills Filter ─── */
  const filterTabs = document.querySelectorAll(".filter-tab");
  const skillRows = document.querySelectorAll(".skill-row");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.filter;
      filterTabs.forEach((t) => t.classList.toggle("active", t === tab));
      skillRows.forEach((row) => {
        const match = selected === "all" || row.dataset.category === selected;
        row.classList.toggle("is-dimmed", !match);
        row.classList.toggle("is-highlighted", selected !== "all" && match);
      });
    });
  });

  /* ─── 9. Production Proof: Interactive Before / After Switch ─── */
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

  /* ─── 10. Services Inquiry Pre-Fill & Contact Form (Web3Forms) ─── */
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
      setTimeout(() => contactName?.focus(), 420);
    });
  });

  contactService?.addEventListener("change", () =>
    syncContactLinks(contactService.value),
  );

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm));
    if (data.botcheck) return;

    if (!WEB3FORMS_KEY) {
      const subject = `${data.service} Inquiry — ${data.name}`;
      const body = `Name: ${data.name}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`;
      window.location.href = `mailto:semryhosam@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      formStatus.className = "form-status success";
      formStatus.textContent =
        "Opening your email app with your message pre-filled.";
      return;
    }

    contactSubmit.disabled = true;
    formStatus.className = "form-status";
    formStatus.textContent = "Transmitting dispatch...";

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
        formStatus.textContent = "Dispatch sent! I'll get back to you soon.";
        contactForm.reset();
      } else {
        throw new Error(result.message || "Failed to send");
      }
    } catch {
      formStatus.className = "form-status error";
      formStatus.textContent =
        "Couldn't send right now — please reach out via WhatsApp or Email.";
    } finally {
      contactSubmit.disabled = false;
    }
  });
})();
