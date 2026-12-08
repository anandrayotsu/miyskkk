document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
1. TAHUN FOOTER OTOMATIS
     ========================================================= */
  const yearNowEl = document.getElementById("yearNow");
  if (yearNowEl) {
    yearNowEl.textContent = new Date().getFullYear();
  }

  /* =========================================================
2. GELEMBUNG KURSOR, SPOTLIGHT & POP TOUCH GLOBAL (RINGAN)
     ========================================================= */
  const cursorBubble = document.getElementById("cursorBubble");
  const cursorSpotlight = document.getElementById("cursorSpotlight");
  const popTouchLayer = document.getElementById("popTouchLayer");

  let mouseX = -100;
  let mouseY = -100;
  let bubbleX = -100;
  let bubbleY = -100;
  let hasPointerMoved = false;

  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hasPointerMoved = true;

      if (cursorBubble && !cursorBubble.classList.contains("is-visible")) {
        cursorBubble.classList.add("is-visible");
      }

      if (cursorSpotlight) {
        cursorSpotlight.style.setProperty("--spot-x", `${mouseX}px`);
        cursorSpotlight.style.setProperty("--spot-y", `${mouseY}px`);
      }

      if (cursorBubble) {
        const interactive = e.target.closest(
          "a, button, .booster-pack, .id-card-3d, .cert-card, .about-center-portrait, input, textarea, label"
        );
        cursorBubble.classList.toggle("is-hovering", Boolean(interactive));
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (cursorBubble) cursorBubble.classList.add("is-pressing");
      spawnPopTouch(e.clientX, e.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerup",
    () => {
      if (cursorBubble) cursorBubble.classList.remove("is-pressing");
    },
    { passive: true }
  );

  function animateCursorBubble() {
    if (hasPointerMoved && cursorBubble) {
      const dx = mouseX - bubbleX;
      const dy = mouseY - bubbleY;
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        bubbleX += dx * 0.22;
        bubbleY += dy * 0.22;
        cursorBubble.style.transform = `translate3d(${(bubbleX - 17).toFixed(1)}px, ${(bubbleY - 17).toFixed(1)}px, 0)`;
      }
    }
    requestAnimationFrame(animateCursorBubble);
  }
  requestAnimationFrame(animateCursorBubble);

  function spawnPopTouch(x, y) {
    if (!popTouchLayer) return;

    const wave1 = document.createElement("span");
    wave1.className = "pop-touch-wave";
    wave1.style.left = `${x}px`;
    wave1.style.top = `${y}px`;

    const wave2 = document.createElement("span");
    wave2.className = "pop-touch-wave is-outer";
    wave2.style.left = `${x}px`;
    wave2.style.top = `${y}px`;

    const core = document.createElement("span");
    core.className = "pop-touch-core";
    core.style.left = `${x}px`;
    core.style.top = `${y}px`;

    popTouchLayer.append(wave1, wave2, core);

    for (let i = 0; i < 5; i++) {
      const dot = document.createElement("span");
      dot.className = "pop-touch-dot";
      const angle = (Math.PI * 2 * i) / 5 + Math.random() * 0.4;
      const dist = 26 + Math.random() * 20;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      popTouchLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 560);
    }

    setTimeout(() => {
      wave1.remove();
      wave2.remove();
      core.remove();
    }, 760);
  }

  /* =========================================================
3. VARIABEL FISIKA KARTU & RANTAI BESI (DIDEKLARASIKAN DI AWAL)
     ========================================================= */
  let cardX = 0;
  let cardY = 0;
  let velX = 0;
  let velY = 0;
  let swingAngle = 0;
  let swingVel = 0;

  /* =========================================================
4. ANIMASI BOOSTER PACK: LOADING 0-100% (2.2s) -> SOBEK + PARTIKEL -> NYANTOL KE TALI BESI
     ========================================================= */
  const boosterOverlay = document.getElementById("boosterPackOverlay");
  const boosterPack = document.getElementById("boosterPack");
  const boosterTearTop = document.getElementById("boosterTearTop");
  const boosterFoilSheen = document.getElementById("boosterFoilSheen");
  const boosterPeekCard = document.getElementById("boosterPeekCard");
  const boosterLoader = document.getElementById("boosterLoader");
  const boosterLoaderFill = document.getElementById("boosterLoaderFill");
  const boosterLoaderPercent = document.getElementById("boosterLoaderPercent");
  const boosterLoaderStatus = document.getElementById("boosterLoaderStatus");
  const boosterSkipBtn = document.getElementById("boosterSkipBtn");

  const lanyardStage = document.getElementById("lanyardStage");
  const targetIdCard3D = document.getElementById("idCard3D");

  const tearCanvas = document.getElementById("boosterTearCanvas");
  const tearCtx = tearCanvas ? tearCanvas.getContext("2d") : null;
  let tearParticles = [];
  let tearLoopId = null;

  function resizeTearCanvas() {
    if (!tearCanvas || !tearCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    tearCanvas.width = Math.floor(window.innerWidth * dpr);
    tearCanvas.height = Math.floor(window.innerHeight * dpr);
    tearCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeTearCanvas();
  window.addEventListener("resize", resizeTearCanvas, { passive: true });

  function spawnBoosterTearParticles(startX, endX, tearY) {
    if (!tearCtx) return;
    const colors = ["#a8cda9", "#e7d188", "#ebf2ec", "#385943", "#8db596", "#ffffff"];
    const shardCount = 56;

    for (let i = 0; i < shardCount; i++) {
      const ratio = i / shardCount;
      const x = startX + (endX - startX) * ratio + (Math.random() * 14 - 7);
      const y = tearY + (Math.random() * 10 - 5);

      const vertices = [];
      const sides = 4;
      const radius = 4.5 + Math.random() * 6.5;
      for (let s = 0; s < sides; s++) {
        const angle = (s / sides) * Math.PI * 2;
        const r = radius * (0.48 + Math.random() * 0.85);
        vertices.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
      }

      tearParticles.push({
        x,
        y,
        vx: (Math.random() - 0.28) * 11,
        vy: -3.8 - Math.random() * 6.5,
        gravity: 0.28 + Math.random() * 0.12,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.34,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.012 + Math.random() * 0.009,
        vertices,
      });
    }

    if (!tearLoopId) {
      animateTearParticles();
    }
  }

  function animateTearParticles() {
    if (!tearCtx) return;
    tearCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = tearParticles.length - 1; i >= 0; i--) {
      const p = tearParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.vRot;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        tearParticles.splice(i, 1);
        continue;
      }

      tearCtx.save();
      tearCtx.translate(p.x, p.y);
      tearCtx.rotate(p.rot);
      tearCtx.globalAlpha = p.alpha;
      tearCtx.fillStyle = p.color;

      tearCtx.beginPath();
      p.vertices.forEach((v, idx) => {
        if (idx === 0) tearCtx.moveTo(v.x, v.y);
        else tearCtx.lineTo(v.x, v.y);
      });
      tearCtx.closePath();
      tearCtx.fill();
      tearCtx.restore();
    }

    if (tearParticles.length > 0) {
      tearLoopId = requestAnimationFrame(animateTearParticles);
    } else {
      tearLoopId = null;
    }
  }

  let isIntroFinished = false;
  const PACK_LOADING_DURATION = 2200; // 2.2 detik (rentang 2 - 2.5 detik)

  function completeCardHookToLanyard(withImpact = true) {
    if (isIntroFinished) return;
    isIntroFinished = true;

    document.body.classList.add("is-home-ready");
    if (lanyardStage) {
      lanyardStage.classList.remove("is-awaiting-card");
    }

    if (withImpact) {
      // Beri impuls fisika ke rantai besi & kartu saat kartu nyantol ke pengait
      velY = 8.5;
      swingVel = 4.2;

      if (targetIdCard3D) {
        const rect = targetIdCard3D.getBoundingClientRect();
        spawnPopTouch(rect.left + rect.width * 0.5, rect.top + 12);
      }
    }

    if (boosterOverlay) {
      boosterOverlay.classList.add("is-fade-out");
      setTimeout(() => {
        boosterOverlay.hidden = true;
      }, 560);
    }
  }

  function flyCardToMetalLanyard() {
    if (isIntroFinished) return;

    if (!boosterPeekCard || !targetIdCard3D) {
      completeCardHookToLanyard(true);
      return;
    }

    const startRect = boosterPeekCard.getBoundingClientRect();
    const endRect = targetIdCard3D.getBoundingClientRect();

    // Pindahkan kartu ke posisi fixed agar bebas melayang dari pack ke tali besi
    boosterPeekCard.classList.add("is-flying-to-lanyard");
    boosterPeekCard.style.left = `${startRect.left}px`;
    boosterPeekCard.style.top = `${startRect.top}px`;
    boosterPeekCard.style.width = `${startRect.width}px`;
    boosterPeekCard.style.height = `${startRect.height}px`;
    boosterPeekCard.style.transform = "translate3d(0, 0, 0) scale(1)";

    const deltaX = endRect.left - startRect.left;
    const deltaY = endRect.top - startRect.top;
    const scaleX = endRect.width / startRect.width;
    const scaleY = endRect.height / startRect.height;

    // Animasi melayang keluar, naik sedikit di atas pengait, lalu turun & nyantol pas di pengait besi
    const flightAnim = boosterPeekCard.animate(
      [
        {
          transform: "translate3d(0px, 0px, 0px) scale(1, 1) rotate(0deg)",
          offset: 0,
        },
        {
          transform: `translate3d(${(deltaX * 0.52).toFixed(1)}px, ${(deltaY * 0.45 - 42).toFixed(1)}px, 0px) scale(${(1 + (scaleX - 1) * 0.5).toFixed(3)}, ${(1 + (scaleY - 1) * 0.5).toFixed(3)}) rotate(-4deg)`,
          offset: 0.45,
        },
        {
          transform: `translate3d(${deltaX.toFixed(1)}px, ${(deltaY - 16).toFixed(1)}px, 0px) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(2deg)`,
          offset: 0.78,
        },
        {
          transform: `translate3d(${deltaX.toFixed(1)}px, ${(deltaY + 6).toFixed(1)}px, 0px) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(-1.2deg)`,
          offset: 0.91,
        },
        {
          transform: `translate3d(${deltaX.toFixed(1)}px, ${deltaY.toFixed(1)}px, 0px) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(0deg)`,
          offset: 1,
        },
      ],
      {
        duration: 780,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }
    );

    flightAnim.onfinish = () => {
      completeCardHookToLanyard(true);
    };
  }

  function triggerBoosterTear() {
    if (isIntroFinished) return;

    // Munculkan layar Home di belakang supaya tali besi siap menangkap kartu
    document.body.classList.add("is-home-ready");
    if (boosterOverlay) {
      boosterOverlay.classList.add("is-revealing-stage");
    }

    // Semburkan partikel sobekan tepat dari garis sobekan booster pack
    if (boosterTearTop) {
      const topRect = boosterTearTop.getBoundingClientRect();
      spawnBoosterTearParticles(topRect.left, topRect.right, topRect.bottom - 2);
      spawnPopTouch(topRect.left + topRect.width * 0.5, topRect.bottom);
    }

    if (boosterPack) {
      boosterPack.classList.remove("is-charging");
      boosterPack.classList.add("is-tearing");
    }

    if (boosterLoader) {
      boosterLoader.classList.add("is-hidden");
    }

    // Tahap 2: Kartu melayang keluar dari dalam bungkus booster pack
    setTimeout(() => {
      if (boosterPack && !isIntroFinished) {
        boosterPack.classList.add("is-revealing");
      }
    }, 240);

    // Tahap 3: Kartu terbang menuju dan nyantol ke tali besi
    setTimeout(() => {
      flyCardToMetalLanyard();
    }, 680);
  }

  function startBoosterAutoLoading() {
    if (!boosterOverlay || !boosterLoaderFill || !boosterLoaderPercent) {
      completeCardHookToLanyard(false);
      return;
    }

    const startTime = performance.now();

    function stepLoader(now) {
      if (isIntroFinished) return;

      const elapsed = now - startTime;
      const rawRatio = Math.min(elapsed / PACK_LOADING_DURATION, 1);
      const easedRatio = 1 - Math.pow(1 - rawRatio, 1.45);
      const percent = Math.floor(easedRatio * 100);

      boosterLoaderFill.style.width = `${percent}%`;
      boosterLoaderPercent.textContent = `${percent}%`;

      if (boosterFoilSheen) {
        const sheenShift = -25 + easedRatio * 55;
        boosterFoilSheen.style.transform = `translate3d(${sheenShift.toFixed(1)}%, ${sheenShift.toFixed(1)}%, 0)`;
      }

      if (percent >= 65 && percent < 100 && boosterPack) {
        boosterPack.classList.add("is-charging");
        if (boosterLoaderStatus) {
          boosterLoaderStatus.textContent = "SIAP MENYOBEK...";
        }
      }

      if (rawRatio < 1) {
        requestAnimationFrame(stepLoader);
      } else {
        boosterLoaderFill.style.width = "100%";
        boosterLoaderPercent.textContent = "100%";
        if (boosterLoaderStatus) {
          boosterLoaderStatus.textContent = "TERBUKA!";
        }
        triggerBoosterTear();
      }
    }

    requestAnimationFrame(stepLoader);
  }

  startBoosterAutoLoading();

  if (boosterSkipBtn) {
    boosterSkipBtn.addEventListener("click", () => {
      completeCardHookToLanyard(false);
    });
  }

  /* =========================================================
5. EFEK CAHAYA TEPI (EDGE GLOW) & TILT KARTU
     ========================================================= */
  document.querySelectorAll(".edge-glow").forEach((el) => {
    el.addEventListener(
      "pointermove",
      (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--edge-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--edge-y", `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );

    el.addEventListener("pointerdown", () => el.classList.add("is-pressed"), { passive: true });
    el.addEventListener("pointerup", () => el.classList.remove("is-pressed"), { passive: true });
    el.addEventListener("pointerleave", () => el.classList.remove("is-pressed"), { passive: true });
  });

  document.querySelectorAll(".tilt-surface").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--card-mx", `${px * 100}%`);
        card.style.setProperty("--card-my", `${py * 100}%`);
      },
      { passive: true }
    );
  });

  /* =========================================================
6. PARTIKEL BACKGROUND CANVAS (OPTIMIZED 60FPS)
     ========================================================= */
  const canvas = document.getElementById("particleCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;

    function resizeCanvas() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    const particles = Array.from({ length: 30 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.2 + Math.random() * 1.6,
    }));

    const MAX_DIST = 130;
    const MAX_DIST_SQ = MAX_DIST * MAX_DIST;

    function drawParticles() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(182, 224, 186, 0.34)";
        ctx.lineWidth = 1;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < MAX_DIST_SQ) {
              const alpha = (1 - Math.sqrt(distSq) / MAX_DIST) * 0.13;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(168, 205, 169, ${alpha.toFixed(3)})`;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }
    requestAnimationFrame(drawParticles);
  }

  /* =========================================================
7. KARTU ID 2 SISI & RANTAI GANTUNGAN KUNCI (STABIL TANPA LAG)
     ========================================================= */
  const chainLinksGroup = document.getElementById("chainLinksGroup");
  const badgePivot = document.getElementById("badgePivot");
  const bottomJumpRing = document.getElementById("bottomJumpRing");
  const idCard3D = document.getElementById("idCard3D");
  const cardSheenGlares = idCard3D ? Array.from(idCard3D.querySelectorAll(".card-sheen-glare")) : [];

  const SVG_NS = "http://www.w3.org/2000/svg";
  const CHAIN_COUNT = 7;
  const chainLinks = [];

  if (chainLinksGroup) {
    for (let i = 0; i < CHAIN_COUNT; i++) {
      const isFront = i % 2 === 0;
      const wLink = isFront ? 13 : 6;
      const hLink = 25;
      const link = document.createElementNS(SVG_NS, "rect");
      link.setAttribute("x", String(-wLink / 2));
      link.setAttribute("y", String(-hLink / 2));
      link.setAttribute("width", String(wLink));
      link.setAttribute("height", String(hLink));
      link.setAttribute("rx", isFront ? "6.5" : "3");
      link.setAttribute("fill", "none");
      link.setAttribute("stroke", isFront ? "url(#silverRingGrad)" : "url(#silverDarkGrad)");
      link.setAttribute("stroke-width", isFront ? "3.5" : "3");
      chainLinksGroup.appendChild(link);
      chainLinks.push(link);
    }
  }

  const RING_X = 210;
  const RING_Y = 64;
  const REST_ANCHOR_X = 210;
  const REST_ANCHOR_Y = 202;

  const chainNodes = Array.from({ length: CHAIN_COUNT + 1 }, (_, idx) => {
    const t = idx / CHAIN_COUNT;
    const x = RING_X;
    const y = RING_Y + (REST_ANCHOR_Y - 8 - RING_Y) * t;
    return { x, y, oldX: x, oldY: y };
  });

  let hoverTiltX = 0;
  let hoverTiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  let isDraggingCard = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerVelX = 0;
  let pointerVelY = 0;
  let grabOffsetRatioX = 0;
  let dragMoved = false;
  let idleClock = 0;
  let lastPhysicsTime = performance.now();

  if (idCard3D) {
    idCard3D.addEventListener("pointerdown", (e) => {
      isDraggingCard = true;
      dragMoved = false;
      dragStartX = e.clientX - cardX;
      dragStartY = e.clientY - cardY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pointerVelX = 0;
      pointerVelY = 0;

      const rect = idCard3D.getBoundingClientRect();
      grabOffsetRatioX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      idCard3D.setPointerCapture(e.pointerId);
    });

    idCard3D.addEventListener("pointermove", (e) => {
      const rect = idCard3D.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      const glareOffsetX = (nx - 0.5) * 45;
      const glareOffsetY = (ny - 0.5) * 45;
      for (let i = 0; i < cardSheenGlares.length; i++) {
        cardSheenGlares[i].style.transform = `translate3d(${glareOffsetX.toFixed(1)}%, ${glareOffsetY.toFixed(1)}%, 0)`;
      }

      targetTiltY = (nx - 0.5) * 30;
      targetTiltX = (0.5 - ny) * 24;

      if (!isDraggingCard) return;

      const nextX = e.clientX - dragStartX;
      const nextY = e.clientY - dragStartY;
      if (Math.hypot(nextX - cardX, nextY - cardY) > 4) {
        dragMoved = true;
      }

      pointerVelX = (e.clientX - lastPointerX) * 0.42;
      pointerVelY = (e.clientY - lastPointerY) * 0.42;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      cardX = Math.max(-520, Math.min(520, nextX));
      cardY = Math.max(-280, Math.min(360, nextY));

      const anchorX = REST_ANCHOR_X + cardX;
      const anchorY = REST_ANCHOR_Y + cardY;
      const pullAngle = (Math.atan2(anchorX - RING_X, anchorY - RING_Y) * -180) / Math.PI;
      const targetAngle = pullAngle * 0.62 + grabOffsetRatioX * 12 + pointerVelX * 0.35;
      swingAngle += (targetAngle - swingAngle) * 0.38;
      swingVel = pointerVelX * 0.22;
      velX = 0;
      velY = 0;
    });

    idCard3D.addEventListener("pointerleave", () => {
      if (!isDraggingCard) {
        targetTiltX = 0;
        targetTiltY = 0;
        for (let i = 0; i < cardSheenGlares.length; i++) {
          cardSheenGlares[i].style.transform = "translate3d(0%, 0%, 0)";
        }
      }
    });

    const releaseCard = (e) => {
      if (!isDraggingCard) return;
      isDraggingCard = false;
      if (e && e.pointerId !== undefined) {
        try {
          idCard3D.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      targetTiltX = 0;
      targetTiltY = 0;

      if (!dragMoved) {
        idCard3D.classList.toggle("is-flipped");
        const dir = Math.random() > 0.5 ? 1 : -1;
        swingVel += dir * 3.8;
        velX += dir * 2.6;
      } else {
        velX = Math.max(-32, Math.min(32, pointerVelX));
        velY = Math.max(-32, Math.min(32, pointerVelY));
        swingVel += pointerVelX * 0.28;
      }
    };

    idCard3D.addEventListener("pointerup", releaseCard);
    idCard3D.addEventListener("pointercancel", releaseCard);
  }

  function updateCardPhysics(now) {
    const dt = Math.min((now - lastPhysicsTime) / 1000, 0.033) || 0.0167;
    lastPhysicsTime = now;
    const stepScale = dt * 60;

    idleClock += 0.022 * stepScale;

    if (!isDraggingCard) {
      const springX = -0.068 * cardX;
      const springY = -0.072 * cardY;
      const dampingXY = Math.pow(0.89, stepScale);
      velX = (velX + springX * stepScale) * dampingXY;
      velY = (velY + springY * stepScale) * dampingXY;
      cardX += velX * stepScale;
      cardY += velY * stepScale;

      if (Math.abs(cardX) < 0.02 && Math.abs(velX) < 0.02) {
        cardX = 0;
        velX = 0;
      }
      if (Math.abs(cardY) < 0.02 && Math.abs(velY) < 0.02) {
        cardY = 0;
        velY = 0;
      }

      const breeze = Math.sin(idleClock) * 0.055;
      const springAngle = -0.055 * swingAngle + breeze - velX * 0.075;
      swingVel = (swingVel + springAngle * stepScale) * Math.pow(0.935, stepScale);
      swingAngle += swingVel * stepScale;
    }

    const tiltEase = 1 - Math.pow(0.82, stepScale);
    hoverTiltX += (targetTiltX - hoverTiltX) * tiltEase;
    hoverTiltY += (targetTiltY - hoverTiltY) * tiltEase;

    const anchorX = REST_ANCHOR_X + cardX;
    const anchorY = REST_ANCHOR_Y + cardY;

    if (badgePivot) {
      badgePivot.style.transform = `translate3d(calc(-50% + ${cardX.toFixed(2)}px), ${cardY.toFixed(2)}px, 0) rotate(${swingAngle.toFixed(2)}deg)`;
    }

    if (idCard3D) {
      idCard3D.style.transform = `rotateX(${hoverTiltX.toFixed(2)}deg) rotateY(${hoverTiltY.toFixed(2)}deg)`;
    }

    if (bottomJumpRing) {
      bottomJumpRing.setAttribute(
        "transform",
        `translate(${anchorX.toFixed(1)}, ${anchorY.toFixed(1)}) rotate(${(swingAngle * 0.65).toFixed(1)})`
      );
    }

    // Update fisika rantai multi-simpul (Verlet Chain)
    const endX = anchorX;
    const endY = anchorY - 8;
    const totalDist = Math.hypot(endX - RING_X, endY - RING_Y);
    const segmentLen = Math.max(18, totalDist / CHAIN_COUNT);

    for (let i = 1; i < chainNodes.length - 1; i++) {
      const node = chainNodes[i];
      const vx = (node.x - node.oldX) * 0.84;
      const vy = (node.y - node.oldY) * 0.84;
      node.oldX = node.x;
      node.oldY = node.y;
      node.x += vx;
      node.y += vy + 0.52;
    }

    for (let iter = 0; iter < 4; iter++) {
      chainNodes[0].x = RING_X;
      chainNodes[0].y = RING_Y;
      chainNodes[chainNodes.length - 1].x = endX;
      chainNodes[chainNodes.length - 1].y = endY;

      for (let i = 0; i < chainNodes.length - 1; i++) {
        const a = chainNodes[i];
        const b = chainNodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (dist - segmentLen) / dist;
        const offsetX = dx * diff * 0.5;
        const offsetY = dy * diff * 0.5;

        if (i !== 0) {
          a.x += offsetX;
          a.y += offsetY;
        }
        if (i + 1 !== chainNodes.length - 1) {
          b.x -= offsetX;
          b.y -= offsetY;
        }
      }
    }

    for (let i = 0; i < chainLinks.length; i++) {
      const a = chainNodes[i];
      const b = chainNodes[i + 1];
      const cx = (a.x + b.x) * 0.5;
      const cy = (a.y + b.y) * 0.5;
      const linkAngle = (Math.atan2(b.x - a.x, b.y - a.y) * -180) / Math.PI;
      chainLinks[i].setAttribute(
        "transform",
        `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${linkAngle.toFixed(1)})`
      );
    }

    requestAnimationFrame(updateCardPhysics);
  }
  requestAnimationFrame(updateCardPhysics);

  /* =========================================================
8. NAVIGASI KAPSUL & SCROLL REVEAL
     ========================================================= */
  const navLinks = document.getElementById("navLinks");
  const navActivePill = document.getElementById("navActivePill");
  const navItems = navLinks ? Array.from(navLinks.querySelectorAll("a")) : [];
  const sections = Array.from(document.querySelectorAll("main .section"));

  function moveNavPill(activeLink) {
    if (!navActivePill || !activeLink) return;
    navActivePill.style.width = `${activeLink.offsetWidth}px`;
    navActivePill.style.transform = `translateX(${activeLink.offsetLeft - 6}px)`;
  }

  const initialActive = navItems.find((a) => a.classList.contains("active")) || navItems[0];
  if (initialActive) {
    requestAnimationFrame(() => moveNavPill(initialActive));
  }
  window.addEventListener(
    "resize",
    () => {
      const currentActive = navItems.find((a) => a.classList.contains("active"));
      if (currentActive) moveNavPill(currentActive);
    },
    { passive: true }
  );

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      navItems.forEach((a) => a.classList.remove("active"));
      link.classList.add("active");
      moveNavPill(link);

      const targetId = link.getAttribute("href")?.replace("#", "");
      const targetSec = targetId ? document.getElementById(targetId) : null;
      if (targetSec) {
        targetSec.classList.remove("is-nav-transitioning");
        void targetSec.offsetWidth;
        targetSec.classList.add("is-nav-transitioning");
      }
    });
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll("[data-reveal]").forEach((el) => revealObserver.observe(el));

  window.addEventListener(
    "scroll",
    () => {
      const scrollPos = window.scrollY + 240;
      for (const sec of sections) {
        if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
          const match = navItems.find((a) => a.getAttribute("href") === `#${sec.id}`);
          if (match && !match.classList.contains("active")) {
            navItems.forEach((a) => a.classList.remove("active"));
            match.classList.add("active");
            moveNavPill(match);
          }
          break;
        }
      }
    },
    { passive: true }
  );

  /* =========================================================
9. FOTO TENGAH ABOUT ME -> TRANSISI KE KARTU POKEMON SAAT DIKLIK
     ========================================================= */
  const aboutPortraitCard = document.getElementById("aboutPortraitCard");

  function togglePortraitToCard() {
    if (!aboutPortraitCard) return;
    const isCardMode = aboutPortraitCard.classList.toggle("is-card-mode");
    aboutPortraitCard.setAttribute("aria-pressed", String(isCardMode));
    aboutPortraitCard.title = isCardMode
      ? "Klik kartu untuk kembali ke foto profil"
      : "Klik foto untuk beralih ke tampilan Kartu ID";
  }

  if (aboutPortraitCard) {
    aboutPortraitCard.addEventListener("click", togglePortraitToCard);
    aboutPortraitCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePortraitToCard();
      }
    });
  }

  /* =========================================================
10. TAB SWITCHER PORTOFOLIO (SERTIFIKAT VS TECH STACK)
     ========================================================= */
  const tabButtons = document.querySelectorAll(".portfolio-tab-btn");
  const tabPanels = document.querySelectorAll(".portfolio-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      tabPanels.forEach((panel) => {
        const match = panel.id === `tab-${target}`;
        panel.hidden = !match;
        panel.classList.toggle("is-active", match);
      });
    });
  });

  /* =========================================================
11. MODAL PRATINJAU GAMBAR SERTIFIKAT
     ========================================================= */
  const certModal = document.getElementById("certModal");
  const modalCertImg = document.getElementById("modalCertImg");
  const closeModalBtn = document.getElementById("closeModalBtn");

  function openCertModal(src, alt) {
    if (!certModal || !modalCertImg) return;
    modalCertImg.src = src;
    modalCertImg.alt = alt || "Pratinjau Sertifikat";
    certModal.hidden = false;
  }

  function closeCertModal() {
    if (!certModal) return;
    certModal.hidden = true;
  }

  document.querySelectorAll(".cert-card").forEach((card) => {
    card.addEventListener("click", () => {
      openCertModal(card.dataset.certImg, card.dataset.certAlt);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCertModal(card.dataset.certImg, card.dataset.certAlt);
      }
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeCertModal);
  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCertModal();
  });

  /* =========================================================
12. FORM HUBUNGI SAYA & PAPAN KOMENTAR
     ========================================================= */
  const directMailForm = document.getElementById("directMailForm");
  const mailFeedback = document.getElementById("mailFeedback");

  if (directMailForm) {
    directMailForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName")?.value.trim() || "Teman";
      if (mailFeedback) {
        mailFeedback.textContent = `Terima kasih, ${name}! Pesan kamu sudah tercatat.`;
      }
      directMailForm.reset();
    });
  }

  const commentForm = document.getElementById("commentForm");
  const commentList = document.getElementById("commentList");
  const commentCount = document.getElementById("commentCount");
  const commentAvatarInput = document.getElementById("commentAvatarInput");
  const avatarFileName = document.getElementById("avatarFileName");
  let uploadedAvatarUrl = "";
  let totalComments = 0;

  if (commentAvatarInput) {
    commentAvatarInput.addEventListener("change", () => {
      const file = commentAvatarInput.files?.[0];
      if (!file) {
        uploadedAvatarUrl = "";
        if (avatarFileName) avatarFileName.textContent = "Pilih Foto Profil";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran file maksimal 5 MB.");
        commentAvatarInput.value = "";
        return;
      }
      if (avatarFileName) avatarFileName.textContent = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedAvatarUrl = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  if (commentForm && commentList) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = document.getElementById("commentAuthor")?.value.trim();
      const text = document.getElementById("commentText")?.value.trim();
      if (!author || !text) return;

      totalComments += 1;
      if (commentCount) commentCount.textContent = String(totalComments);
      commentList.hidden = false;

      const item = document.createElement("div");
      item.className = "comment-item bubble-glow";

      const avatar = document.createElement("div");
      avatar.className = "comment-avatar";
      if (uploadedAvatarUrl) {
        const img = document.createElement("img");
        img.src = uploadedAvatarUrl;
        img.alt = author;
        avatar.appendChild(img);
      } else {
        avatar.textContent = author.charAt(0).toUpperCase();
      }

      const content = document.createElement("div");
      content.className = "comment-content";

      const meta = document.createElement("div");
      meta.className = "comment-meta";
      const strong = document.createElement("strong");
      strong.textContent = author;
      const time = document.createElement("span");
      time.textContent = "Baru saja";
      meta.append(strong, time);

      const p = document.createElement("p");
      p.textContent = text;

      content.append(meta, p);
      item.append(avatar, content);
      commentList.prepend(item);

      commentForm.reset();
      uploadedAvatarUrl = "";
      if (avatarFileName) avatarFileName.textContent = "Pilih Foto Profil";
    });
  }
});