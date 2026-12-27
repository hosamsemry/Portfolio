(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ─── 1. Footer Year & Mobile Navigation ─── */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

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

  /* ─── 2. Active Section Nav Highlight ─── */
  const navAnchors = [...document.querySelectorAll('#navLinks a[href^="#"]')];
  const navSections = navAnchors
    .map((a) => ({ link: a, section: document.querySelector(a.getAttribute("href")) }))
    .filter((item) => item.section);

  const syncActiveNav = () => {
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 40;
    let active = null;
    if (atBottom) {
      active = navSections[navSections.length - 1]?.link || null;
    } else {
      const threshold = window.scrollY + 130;
      for (const { link, section } of navSections) {
        if (section.offsetTop <= threshold) active = link;
      }
    }
    navAnchors.forEach((a) => a.classList.toggle("active", a === active));
  };

  window.addEventListener("scroll", syncActiveNav, { passive: true });
  syncActiveNav();

  /* ─── 3. Reveal on Scroll ─── */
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ─── 4. Interactive Before / After Benchmark Toggle ─── */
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
      .querySelectorAll(".bench-num, .bench-delta, .bench-state-label")
      .forEach((el) => {
        const nextText = el.dataset[attr];
        if (nextText) el.textContent = nextText;
      });
  };

  benchButtons.forEach((btn) => {
    btn.addEventListener("click", () => setBenchmarkMode(btn.dataset.mode));
  });

  /* ─── 5. Skills Filter ─── */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillGroups = document.querySelectorAll(".skill-group");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      skillGroups.forEach((group) => {
        const match = selected === "all" || group.dataset.category === selected;
        group.classList.toggle("is-dimmed", !match);
        group.classList.toggle(
          "is-highlighted",
          selected !== "all" && match,
        );
      });
    });
  });

  /* ─── 6. Services Inquiry Pre-Fill & Contact Form (Web3Forms) ─── */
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
    formStatus.textContent = "Sending...";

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

  /* ─── 7. Kinetic 2D Physics & Stress-Test Sandbox ─── */
  const canvas = document.getElementById("physicsCanvas");
  const viewport = document.getElementById("sandboxViewport");
  const callout = document.getElementById("sandboxCallout");
  const stressBtn = document.getElementById("stressTestBtn");
  const navStressBtn = document.getElementById("navStressBtn");
  const zeroGBtn = document.getElementById("zeroGravityBtn");
  const resetBtn = document.getElementById("resetSandboxBtn");
  const telRequests = document.getElementById("telRequests");
  const telLatency = document.getElementById("telLatency");
  const telStatusText = document.getElementById("telStatusText");

  if (!canvas || !viewport) return;

  const ctx = canvas.getContext("2d");
  const TOKENS = [
    { label: "PYTHON", variant: "white" },
    { label: "DJANGO", variant: "lime" },
    { label: "SQL SERVER", variant: "white" },
    { label: "REDIS", variant: "lime" },
    { label: "CELERY", variant: "dark" },
    { label: "700x SQL", variant: "lime" },
    { label: "SCADA", variant: "dark" },
    { label: "DOCKER", variant: "white" },
    { label: "POSTGRESQL", variant: "dark" },
    { label: "FLUTTER", variant: "white" },
    { label: "REACT", variant: "dark" },
    { label: "AES-256", variant: "white" },
  ];

  const STYLES = {
    lime: {
      bg: "#C8FF00",
      text: "#0A0A0C",
      border: "#D8FF4D",
    },
    white: {
      bg: "#F3F3F6",
      text: "#0A0A0C",
      border: "#FFFFFF",
    },
    dark: {
      bg: "#1B1B21",
      text: "#F5F5F7",
      border: "rgba(255, 255, 255, 0.2)",
    },
  };

  let W = 0;
  let H = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let bodies = [];
  let particles = [];
  let sparks = [];
  let zeroG = false;
  let stressRemaining = 0;
  let totalProcessed = 4000;
  let liveLatency = 127;
  let draggedBody = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerVx = 0;
  let pointerVy = 0;
  let hasInteracted = false;

  const hideCallout = () => {
    if (!hasInteracted && callout) {
      hasInteracted = true;
      callout.style.opacity = "0";
    }
  };

  const measurePill = (label) => {
    const compact = W < 640;
    const fontSize = compact ? 12 : 14;
    const h = compact ? 36 : 44;
    ctx.font = `700 ${fontSize}px "Archivo", "Inter", sans-serif`;
    const textWidth = ctx.measureText(label).width;
    const padX = compact ? 18 : 24;
    const w = Math.max(h + 24, Math.ceil(textWidth + padX * 2));
    return { w, h, fontSize };
  };

  const createBodies = (cascadeFromTop = true) => {
    const compact = W < 640;
    const count = compact ? 9 : TOKENS.length;
    const activeTokens = TOKENS.slice(0, count);
    const cols = compact ? 3 : 4;
    const colW = (W - 40) / cols;

    bodies = activeTokens.map((t, i) => {
      const { w, h, fontSize } = measurePill(t.label);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jitterX = (Math.random() - 0.5) * Math.min(36, colW * 0.25);
      const x = Math.max(
        w / 2 + 12,
        Math.min(W - w / 2 - 12, 20 + col * colW + colW / 2 + jitterX),
      );
      const y = cascadeFromTop
        ? 36 + row * (h + 18) + (Math.random() - 0.5) * 14
        : H - h / 2 - 12 - row * (h + 10);

      return {
        label: t.label,
        variant: t.variant,
        x,
        y,
        vx: (Math.random() - 0.5) * 1.4,
        vy: cascadeFromTop ? Math.random() * 1.2 : 0,
        angle: (Math.random() - 0.5) * 0.26,
        va: (Math.random() - 0.5) * 0.015,
        w,
        h,
        r: h / 2,
        halfSpan: Math.max(4, w / 2 - h / 2),
        fontSize,
        mass: w * h * 0.001,
        flash: 0,
      };
    });
  };

  const resize = (recreate = false) => {
    const rect = viewport.getBoundingClientRect();
    W = Math.max(300, Math.floor(rect.width));
    H = Math.max(240, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (recreate || bodies.length === 0) {
      createBodies(true);
    } else {
      bodies.forEach((b) => {
        b.x = Math.max(b.w / 2 + 8, Math.min(W - b.w / 2 - 8, b.x));
        b.y = Math.max(b.h / 2 + 8, Math.min(H - b.h / 2 - 8, b.y));
      });
    }
  };

  /* Multi-sphere capsule nodes (left cap, center, right cap) for rock-solid stacking */
  const getCapsules = (b) => {
    const cos = Math.cos(b.angle);
    const sin = Math.sin(b.angle);
    const s = b.halfSpan;
    return [
      { x: b.x - cos * s, y: b.y - sin * s, offX: -cos * s, offY: -sin * s },
      { x: b.x, y: b.y, offX: 0, offY: 0 },
      { x: b.x + cos * s, y: b.y + sin * s, offX: cos * s, offY: sin * s },
    ];
  };

  const spawnBurstAt = (x, y, count) => {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 36,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 2.6,
        vy: 1.5 + Math.random() * 2.8,
        r: 2.2 + Math.random() * 1.5,
        handled: false,
      });
    }
  };

  const triggerStressTest = () => {
    hideCallout();
    stressRemaining = 140;
    if (telStatusText) {
      telStatusText.textContent = "STRESS TEST ACTIVE · DISTRIBUTING LOAD";
    }
  };

  const stepPhysics = () => {
    const gravity = zeroG ? 0 : 0.42;
    const airDrag = zeroG ? 0.992 : 0.994;
    const angDrag = 0.95;

    /* Spawn stress-test rain */
    if (stressRemaining > 0) {
      const batch = Math.min(4, stressRemaining);
      for (let i = 0; i < batch; i++) {
        particles.push({
          x: 24 + Math.random() * (W - 48),
          y: -4 - Math.random() * 12,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 2.4 + Math.random() * 2.8,
          r: 2.3 + Math.random() * 1.5,
          handled: false,
        });
      }
      stressRemaining -= batch;
      liveLatency = Math.min(184, liveLatency + 1.6);
    } else if (particles.length === 0) {
      liveLatency += (127 - liveLatency) * 0.08;
      if (
        telStatusText &&
        telStatusText.textContent.startsWith("STRESS TEST ACTIVE")
      ) {
        telStatusText.textContent = "BURST CLEARED · 0 DROPPED · NOMINAL";
      }
    }

    /* Update pills */
    for (const b of bodies) {
      if (b.flash > 0) b.flash = Math.max(0, b.flash - 0.05);

      if (b === draggedBody) {
        const targetX = pointerX - dragOffsetX;
        const targetY = pointerY - dragOffsetY;
        b.vx = (targetX - b.x) * 0.42;
        b.vy = (targetY - b.y) * 0.42;
        b.x += b.vx;
        b.y += b.vy;
        b.va = b.va * 0.8 + b.vx * 0.0025;
        b.angle += b.va;
        continue;
      }

      b.vy += gravity;
      b.vx *= airDrag;
      b.vy *= airDrag;
      b.va *= angDrag;

      /* Subtle gentle drift in Zero-G */
      if (zeroG && Math.hypot(b.vx, b.vy) < 0.35) {
        b.vx += (Math.random() - 0.5) * 0.08;
        b.vy += (Math.random() - 0.5) * 0.08;
      }

      b.x += b.vx;
      b.y += b.vy;
      b.angle += b.va;
    }

    /* Solver passes for clean stacking & wall contact */
    const pad = 10;
    for (let iter = 0; iter < 3; iter++) {
      /* Capsule-to-wall bounds */
      for (const b of bodies) {
        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);
        const ends = [-b.halfSpan, b.halfSpan];
        for (const s of ends) {
          const ex = b.x + cos * s;
          const ey = b.y + sin * s;

          if (ey + b.r > H - pad) {
            const pen = ey + b.r - (H - pad);
            b.y -= pen * 0.65;
            if (b.vy > 0) b.vy *= -0.26;
            b.vx *= 0.92;
            const torque = -cos * s * pen * 0.00055;
            b.va += torque;
          }
          if (ey - b.r < pad) {
            const pen = pad - (ey - b.r);
            b.y += pen * 0.65;
            if (b.vy < 0) b.vy *= -0.35;
          }
          if (ex - b.r < pad) {
            const pen = pad - (ex - b.r);
            b.x += pen * 0.65;
            if (b.vx < 0) b.vx *= -0.45;
          }
          if (ex + b.r > W - pad) {
            const pen = ex + b.r - (W - pad);
            b.x -= pen * 0.65;
            if (b.vx > 0) b.vx *= -0.45;
          }
        }
      }

      /* Pairwise multi-sphere pill collisions */
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        const capsA = getCapsules(a);
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          const maxReach = a.w * 0.55 + b.w * 0.55;
          if (
            Math.abs(a.x - b.x) > maxReach ||
            Math.abs(a.y - b.y) > maxReach
          ) {
            continue;
          }

          const capsB = getCapsules(b);
          const minDist = a.r + b.r;
          const minDistSq = minDist * minDist;

          for (const ca of capsA) {
            for (const cb of capsB) {
              const dx = cb.x - ca.x;
              const dy = cb.y - ca.y;
              const dSq = dx * dx + dy * dy;
              if (dSq > 0.001 && dSq < minDistSq) {
                const dist = Math.sqrt(dSq);
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;

                const invA = a === draggedBody ? 0 : 1 / a.mass;
                const invB = b === draggedBody ? 0 : 1 / b.mass;
                const invSum = invA + invB || 1;
                const corr = overlap * 0.42;

                a.x -= nx * corr * (invA / invSum);
                a.y -= ny * corr * (invA / invSum);
                b.x += nx * corr * (invB / invSum);
                b.y += ny * corr * (invB / invSum);

                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const imp = (-1.18 * vn) / invSum;
                  const ix = imp * nx;
                  const iy = imp * ny;
                  a.vx -= ix * invA;
                  a.vy -= iy * invA;
                  b.vx += ix * invB;
                  b.vy += iy * invB;

                  a.va -= (ca.offX * iy - ca.offY * ix) * 0.00018 * invA;
                  b.va += (cb.offX * iy - cb.offY * ix) * 0.00018 * invB;
                }
              }
            }
          }
        }
      }
    }

    /* Update stress-test request particles */
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += zeroG ? 0.08 : 0.19;
      p.x += p.vx;
      p.y += p.vy;

      /* Bounce off side walls */
      if (p.x < 6) {
        p.x = 6;
        p.vx *= -0.7;
      } else if (p.x > W - 6) {
        p.x = W - 6;
        p.vx *= -0.7;
      }

      /* Collide with pills */
      for (const b of bodies) {
        const dx = p.x - b.x;
        const dy = p.y - b.y;
        const cos = Math.cos(-b.angle);
        const sin = Math.sin(-b.angle);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const clampedX = Math.max(-b.halfSpan, Math.min(b.halfSpan, lx));
        const cx = lx - clampedX;
        const cy = ly;
        const distSq = cx * cx + cy * cy;
        const rad = b.r + p.r;

        if (distSq < rad * rad && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const lnx = cx / dist;
          const lny = cy / dist;
          const wnx = lnx * Math.cos(b.angle) - lny * Math.sin(b.angle);
          const wny = lnx * Math.sin(b.angle) + lny * Math.cos(b.angle);

          p.x += wnx * (rad - dist);
          p.y += wny * (rad - dist);
          p.vx = p.vx * 0.65 + wnx * 2.1 + (Math.random() - 0.5) * 0.9;
          p.vy = Math.abs(p.vy) * -0.32 + wny * 1.5;

          if (!p.handled) {
            p.handled = true;
            b.flash = 1;
            b.vy += 0.18;
            b.va += (Math.random() - 0.5) * 0.008;
          }
          break;
        }
      }

      /* Absorbed at intake floor */
      if (p.y > H - 4) {
        totalProcessed += 10;
        sparks.push({ x: p.x, y: H - 5, life: 1 });
        particles.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].life -= 0.08;
      if (sparks[i].life <= 0) sparks.splice(i, 1);
    }

    /* Update telemetry readouts */
    if (telRequests) {
      telRequests.textContent = `${totalProcessed.toLocaleString()} REQ/DAY`;
    }
    if (telLatency) {
      telLatency.textContent = `${Math.round(liveLatency)}ms`;
    }
  };

  const drawRoundedPill = (w, h, r) => {
    const x = -w / 2;
    const y = -h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  };

  const render = () => {
    ctx.clearRect(0, 0, W, H);

    /* Subtle intake line along floor */
    ctx.fillStyle = "rgba(200, 255, 0, 0.14)";
    ctx.fillRect(0, H - 2, W, 2);

    /* Draw request particles */
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.handled ? "#34D399" : "#C8FF00";
      ctx.fill();
    }

    /* Draw floor absorption sparks */
    for (const s of sparks) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4 * s.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 255, 0, ${s.life * 0.65})`;
      ctx.fill();
    }

    /* Draw physics tech pills */
    for (const b of bodies) {
      const style = STYLES[b.variant];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      drawRoundedPill(b.w, b.h, b.r);
      ctx.fillStyle = style.bg;
      ctx.fill();

      ctx.lineWidth = b.flash > 0.1 || b === draggedBody ? 2 : 1;
      ctx.strokeStyle =
        b.flash > 0.1 || b === draggedBody ? "#C8FF00" : style.border;
      ctx.stroke();

      ctx.font = `800 ${b.fontSize}px "Archivo", "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = style.text;
      ctx.fillText(b.label, 0, 1);

      ctx.restore();
    }
  };

  /* Hit-test helper for grabbing pills */
  const findBodyAt = (x, y) => {
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      const dx = x - b.x;
      const dy = y - b.y;
      const cos = Math.cos(-b.angle);
      const sin = Math.sin(-b.angle);
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const clampedX = Math.max(-b.halfSpan, Math.min(b.halfSpan, lx));
      const cx = lx - clampedX;
      if (cx * cx + ly * ly <= b.r * b.r) {
        return b;
      }
    }
    return null;
  };

  const getLocalPoint = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const onPointerDown = (clientX, clientY, isTouch = false, evt = null) => {
    const pt = getLocalPoint(clientX, clientY);
    pointerX = pt.x;
    pointerY = pt.y;
    pointerVx = 0;
    pointerVy = 0;

    const hit = findBodyAt(pt.x, pt.y);
    if (hit) {
      if (isTouch && evt) evt.preventDefault();
      hideCallout();
      draggedBody = hit;
      dragOffsetX = pt.x - hit.x;
      dragOffsetY = pt.y - hit.y;
      viewport.classList.add("is-dragging");
      /* Move grabbed pill to front */
      bodies = bodies.filter((b) => b !== hit);
      bodies.push(hit);
    } else if (!isTouch) {
      hideCallout();
      spawnBurstAt(pt.x, Math.min(pt.y, H - 60), 18);
    }
  };

  const onPointerMove = (clientX, clientY, isTouch = false, evt = null) => {
    if (!draggedBody) return;
    if (isTouch && evt) evt.preventDefault();
    const pt = getLocalPoint(clientX, clientY);
    pointerVx = pt.x - pointerX;
    pointerVy = pt.y - pointerY;
    pointerX = pt.x;
    pointerY = pt.y;
  };

  const onPointerUp = () => {
    if (!draggedBody) return;
    draggedBody.vx = Math.max(-18, Math.min(18, pointerVx * 1.15));
    draggedBody.vy = Math.max(-18, Math.min(18, pointerVy * 1.15));
    draggedBody = null;
    viewport.classList.remove("is-dragging");
  };

  canvas.addEventListener("mousedown", (e) =>
    onPointerDown(e.clientX, e.clientY),
  );
  window.addEventListener("mousemove", (e) =>
    onPointerMove(e.clientX, e.clientY),
  );
  window.addEventListener("mouseup", onPointerUp);

  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches[0]) {
        onPointerDown(e.touches[0].clientX, e.touches[0].clientY, true, e);
      }
    },
    { passive: false },
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (draggedBody && e.touches[0]) {
        onPointerMove(e.touches[0].clientX, e.touches[0].clientY, true, e);
      }
    },
    { passive: false },
  );
  window.addEventListener("touchend", onPointerUp);

  /* Sandbox buttons */
  stressBtn?.addEventListener("click", triggerStressTest);

  navStressBtn?.addEventListener("click", () => {
    const shell = document.getElementById("sandboxShell");
    if (shell && window.scrollY > 180) {
      shell.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(triggerStressTest, 350);
    } else {
      triggerStressTest();
    }
  });

  zeroGBtn?.addEventListener("click", () => {
    hideCallout();
    zeroG = !zeroG;
    zeroGBtn.classList.toggle("is-active", zeroG);
    zeroGBtn.setAttribute("aria-pressed", String(zeroG));
    bodies.forEach((b) => {
      b.vx += (Math.random() - 0.5) * 4;
      b.vy += zeroG ? -(2 + Math.random() * 4) : 1.5;
      b.va += (Math.random() - 0.5) * 0.08;
    });
    if (telStatusText) {
      telStatusText.textContent = zeroG
        ? "ZERO-G MODE · FLOATING STACK"
        : "GRAVITY RESTORED · 12 MODULES ONLINE";
    }
  });

  resetBtn?.addEventListener("click", () => {
    hideCallout();
    zeroG = false;
    zeroGBtn?.classList.remove("is-active");
    zeroGBtn?.setAttribute("aria-pressed", "false");
    particles = [];
    sparks = [];
    stressRemaining = 0;
    createBodies(true);
    if (telStatusText) {
      telStatusText.textContent = "RESET COMPLETE · 12 MODULES ONLINE";
    }
  });

  /* Resize observer */
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resize(false), 120);
  });

  /* Start loop */
  resize(true);
  if (!prefersReducedMotion) {
    /* Gentle welcome burst after fonts settle */
    setTimeout(() => {
      if (stressRemaining === 0 && particles.length === 0) {
        spawnBurstAt(W * 0.5, 16, 26);
      }
    }, 600);

    const loop = () => {
      stepPhysics();
      render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } else {
    /* Static settled render for reduced-motion preference */
    for (let i = 0; i < 160; i++) stepPhysics();
    render();
  }
})();
