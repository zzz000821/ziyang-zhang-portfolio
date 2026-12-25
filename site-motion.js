const portfolioMotion = (() => {
  const root = document.documentElement;
  const top = document.querySelector(".top");
  const mastheadCanvas = document.getElementById("masthead-canvas");
  const echoCanvas = document.querySelector(".home-motion-echo");
  const art = mastheadCanvas.parentElement;
  const footer = document.querySelector(".footer");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  let frame = 0;
  let start = 0;
  let home = false;
  let pointerX = 0;
  let pointerY = 0;
  let actualX = 0;
  let actualY = 0;
  let lastClick = -1000;
  let spark;
  let panelPulse;

  function drawSurface(ctx, width, height, swivel, tilt, phase, bloom, onPaper) {
    const scale = Math.min(width * .185, height * .235);
    const cx = width * .51;
    const cy = height * .5;
    const sinY = Math.sin(swivel);
    const cosY = Math.cos(swivel);
    const sinX = Math.sin(tilt);
    const cosX = Math.cos(tilt);
    const twist = -.31;
    const sinZ = Math.sin(twist);
    const cosZ = Math.cos(twist);
    if (!onPaper) {
      const focus = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 3.15);
      focus.addColorStop(0, "rgba(130, 86, 179, .32)");
      focus.addColorStop(.67, "rgba(100, 64, 142, .19)");
      focus.addColorStop(1, "rgba(100, 64, 142, 0)");
      ctx.fillStyle = focus;
      ctx.fillRect(0, 0, width, height);
    }

    function project(angle, lateral) {
      const loop = angle;
      const ridge = 3 * angle + phase;
      const radius = 1.65 + .27 * Math.cos(ridge) + .12 * Math.sin(angle * 2);
      const yaw = ridge + .4;
      const span = lateral * (.76 + .16 * Math.sin(ridge + .4)) * bloom;
      const r = radius + span * Math.cos(yaw);
      const x = r * Math.cos(loop);
      const y = r * Math.sin(loop);
      const z = .41 * Math.sin(ridge) + span * Math.sin(yaw) + .3 * lateral ** 2;
      const ax = x * cosY + z * sinY;
      const az = z * cosY - x * sinY;
      const by = y * cosX - az * sinX;
      const bz = y * sinX + az * cosX;
      const lens = 8 / (8 - bz);
      return { x: cx + (ax * cosZ - by * sinZ) * scale * lens,
        y: cy + (ax * sinZ + by * cosZ) * scale * lens, z: bz };
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-.21 + swivel * .13);
    ctx.strokeStyle = onPaper ? "#8a6ba955" : "#d7bbff55";
    ctx.lineWidth = .6;
    for (const radius of [1.51, 2.37]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, scale * radius, scale * radius * .76, 0, 0, tau);
      ctx.stroke();
    }
    for (let tick = 0; tick < 72; tick++) {
      const angle = tick * tau / 72;
      const inset = tick % 6 === 0 ? .125 : .045;
      const x = Math.cos(angle) * scale;
      const y = Math.sin(angle) * scale * .76;
      ctx.beginPath();
      ctx.moveTo(x * 2.37, y * 2.37);
      ctx.lineTo(x * (2.37 - inset), y * (2.37 - inset));
      ctx.stroke();
    }
    ctx.restore();

    const palette = ctx.createLinearGradient(cx - 2 * scale, cy + 1.4 * scale, cx + 2 * scale, cy - 1.7 * scale);
    palette.addColorStop(0, onPaper ? "#725894" : "#9177c4");
    palette.addColorStop(.28, onPaper ? "#8c6db6" : "#bea2f1");
    palette.addColorStop(.55, onPaper ? "#9a74b5" : "#e7cbff");
    palette.addColorStop(.77, onPaper ? "#9866a0" : "#d9a4ef");
    palette.addColorStop(1, onPaper ? "#79528d" : "#a477cf");
    ctx.strokeStyle = palette;
    const lanes = width < 520 ? 22 : 32;
    const segments = 126;
    for (let lane = 0; lane <= lanes; lane++) {
      const cross = 2 * lane / lanes - 1;
      const edge = lane === 0 || lane === lanes;
      ctx.globalAlpha = edge ? .94 : .36 + .47 * Math.abs(cross);
      ctx.lineWidth = edge ? 1.5 : .78;
      ctx.beginPath();
      for (let index = 0; index <= segments; index++) {
        const { x, y } = project(index * tau / segments, cross);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function paint(canvas, now, scrollPosition, onPaper) {
    const ctx = canvas.getContext("2d");
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!ctx || width < 2 || height < 2) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, width < 530 ? 1.35 : 1.65);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const staticPose = reduced.matches;
    const elapsed = staticPose ? 1 : Math.min((now - start) / 1450, 1);
    const easing = 1 - Math.pow(1 - elapsed, 3);
    const settle = staticPose ? 0 : 1 - easing;
    const scrollTilt = staticPose ? 0 : scrollPosition;
    const clickAge = now - lastClick;
    const pulse = staticPose || clickAge > 780 ? 0 : Math.sin(Math.PI * clickAge / 780) * .14;
    const phase = staticPose ? 0 : Math.sin((now - start) / 6200) * .43;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawSurface(ctx, width, height,
      -.28 + settle * .94 + (staticPose ? 0 : actualX * .78) + scrollTilt * .6 + pulse,
      .67 + settle * .25 + (staticPose ? 0 : actualY * .46) + scrollTilt * .18,
      phase + scrollTilt * 1.35 + pulse * 3, .54 + easing * .46 + pulse * 1.9, onPaper);
    return true;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight);
    const y = Math.max(0, window.scrollY);
    const fraction = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;
    const progress = fraction.toFixed(4);
    if (root.style.getPropertyValue("--scroll-progress") !== progress) {
      root.style.setProperty("--scroll-progress", progress);
      root.style.setProperty("--scroll-shift", Math.min(150, y * .17).toFixed(1) + "px");
      root.style.setProperty("--footer-shift", (fraction * 110 - 90).toFixed(1) + "px");
    }
    const edge = y <= 4 ? "top" : (maxScroll - y <= 6 ? "bottom" : "middle");
    if (root.dataset.scrollEdge !== edge) root.dataset.scrollEdge = edge;
    if (!home) return;
    const inFrame = art.getBoundingClientRect().bottom > top.offsetHeight;
    const moving = !reduced.matches;
    root.toggleAttribute("data-home-echo", moving && !inFrame);
    if (!moving) {
      if (inFrame) paint(mastheadCanvas, now, fraction, false);
      return;
    }
    const pointerMoving = Math.abs(pointerX - actualX) + Math.abs(pointerY - actualY) > .004;
    if (pointerMoving) {
      actualX += (pointerX - actualX) * .19;
      actualY += (pointerY - actualY) * .19;
      footer.style.setProperty("--home-shift-x", (actualX * 45).toFixed(1) + "px");
      footer.style.setProperty("--home-shift-y", (actualY * 32).toFixed(1) + "px");
    }
    const clicking = now - lastClick < 780;
    if (paint(inFrame ? mastheadCanvas : echoCanvas, now, fraction, !inFrame) &&
        (inFrame || pointerMoving || clicking)) schedule();
  }

  function setPointer(event) {
    if (!home || reduced.matches || !event.isPrimary) return;
    pointerX = Math.max(-1, Math.min(1, event.clientX / root.clientWidth * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, event.clientY / root.clientHeight * 2 - 1));
    schedule();
  }

  window.addEventListener("pointerdown", setPointer, { passive: true });
  window.addEventListener("pointermove", setPointer, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (!home || event.pointerType !== "mouse" || event.relatedTarget) return;
    pointerX = pointerY = 0;
    schedule();
  });

  document.addEventListener("click", (event) => {
    if (reduced.matches || event.button !== 0 || event.detail === 0 ||
        event.target.closest('a[href^="#"], #back-to-top, video, audio, dialog, input, select, textarea')) return;
    if (home) {
      lastClick = performance.now();
      schedule();
    }
    spark?.remove();
    spark = document.createElement("span");
    spark.className = "site-click-spark";
    spark.setAttribute("aria-hidden", "true");
    spark.style.left = event.clientX + "px";
    spark.style.top = event.clientY + "px";
    spark.addEventListener("animationend", (end) => end.currentTarget.remove(), { once: true });
    document.body.append(spark);

    const panel = event.target.closest(".route-heading, .footer");
    if (panel) {
      panelPulse?.cancel();
      panelPulse = panel.animate([
        { "--panel-pulse": "0px" }, { "--panel-pulse": "27px", offset: .38 }, { "--panel-pulse": "0px" },
      ], { duration: 740, easing: "ease-out" });
    }
  });

  function resize() {
    root.style.setProperty("--nav-height", top.offsetHeight + "px");
    schedule();
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(top);
  reduced.addEventListener?.("change", () => {
    spark?.remove();
    panelPulse?.cancel();
    schedule();
  });
  document.getElementById("back-to-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
  });

  return {
    setRoute(active, changed) {
      home = active === "home";
      if (changed) {
        panelPulse?.cancel();
        footer.classList.remove("route-enter");
        void footer.offsetWidth;
        footer.classList.add("route-enter");
        root.removeAttribute("data-scroll-edge");
        root.removeAttribute("data-home-echo");
        footer.style.removeProperty("--home-shift-x");
        footer.style.removeProperty("--home-shift-y");
        start = performance.now();
        pointerX = pointerY = actualX = actualY = 0;
        lastClick = -1000;
      }
      resize();
    },
  };
})();
