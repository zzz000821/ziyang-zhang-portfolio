function fitCanvas(canvas) {
  const resize = ([entry]) => {
    const width = Math.max(360, Math.min(1200, Math.round(entry.contentRect.width * Math.min(devicePixelRatio || 1, 2))));
    if (width === canvas.width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 9 / 16);
  };
  new ResizeObserver(resize).observe(canvas);
}

export function createCanvasParticleRenderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const models = new Map();
  const stills = new Map();
  const stars = Array.from({ length: 110 }, () => [Math.random(), Math.random(), Math.random()]);
  fitCanvas(canvas);
  let quality = 1;
  return {
    basic: true,
    setQuality(value) { quality = value; },
    add(index, bytes) {
      const raw = new DataView(bytes);
      const groups = Array.from({ length: 24 }, () => []);
      const stride = Math.max(1, Math.floor(bytes.byteLength / (9 * 6800))) * 9;
      for (let offset = 0; offset < bytes.byteLength; offset += stride) {
        const intensity = [6, 7, 8].map((axis) => raw.getUint8(offset + axis));
        const brightest = Math.max(...intensity);
        const shade = Math.min(2, Math.floor(brightest / 86));
        const [red, green, blue] = intensity.map((value) => Number(value > brightest * .65));
        const group = groups[shade * 8 + red * 4 + green * 2 + blue];
        group.push([
          raw.getInt16(offset, true) / 15000,
          raw.getInt16(offset + 2, true) / 15000,
          raw.getInt16(offset + 4, true) / 15000,
          Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1,
        ]);
      }
      models.set(index, groups);
    },
    hasDetail: (index) => stills.get(index)?.every((image) => image.complete && image.naturalWidth),
    async loadDetail(index) {
      const photos = ["front", "back"].map((side) => {
        const image = new Image();
        image.src = "assets/object-" + side + "-" + (index + 1) + ".webp?v=3";
        return image;
      });
      stills.set(index, photos);
      await Promise.all(photos.map((image) => image.decode()));
      return true;
    },
    draw({ index, angle, zoom, centered, scatter, detail, time }) {
      const { width, height } = canvas;
      const cx = width * (.5 + centered * .5);
      const cy = height / 2;
      ctx.fillStyle = "#030305";
      ctx.fillRect(0, 0, width, height);
      const pixel = Math.max(.6, width / 1000);
      for (const [x, y, opacity] of stars) {
        ctx.fillStyle = opacity > .8 ? "#317947" : "#333552";
        ctx.fillRect(x * width + Math.sin(time * .2 + opacity * 12) * 5, y * height, pixel, pixel);
      }
      const [sx, sy, sz] = angle.map(Math.sin);
      const [cxRot, cyRot, czRot] = angle.map(Math.cos);
      const horizontal = width * zoom * .17;
      const vertical = height * zoom * .30;
      const back = cxRot * cyRot < 0;
      const photo = stills.get(index)?.[Number(back)];
      const opacity = photo?.naturalWidth ? detail * Math.max(0, 1 - scatter * 3) : 0;
      if (opacity > .005) {
        const flipX = back && index !== 2 ? -1 : 1;
        const flipY = back && index === 2 ? -1 : 1;
        const extent = Math.max(photo.naturalWidth, photo.naturalHeight);
        const w = 2 * photo.naturalWidth / extent;
        const h = 2 * photo.naturalHeight / extent;
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.transform(
          horizontal * (cyRot * czRot + sy * sx * sz) * flipX,
          -vertical * (cyRot * sz - sy * sx * czRot) * flipX,
          horizontal * cxRot * sz * flipY, vertical * cxRot * czRot * flipY, cx, cy,
        );
        ctx.drawImage(photo, -w / 2, -h / 2, w, h);
        ctx.restore();
      }
      const groups = models.get(index);
      if (!groups) return;
      const dotSize = Math.max(pixel * 1.45, 1.12 * width / (canvas.clientWidth || width) * Math.min(1, scatter / .55));
      ctx.globalAlpha = (.76 + .12 * scatter) * (1 - opacity);
      ctx.globalCompositeOperation = "lighter";
      for (let group = 0; group < groups.length; group++) {
        if (!groups[group].length) continue;
        const base = 13 + Math.floor(group / 8) * 13;
        ctx.fillStyle = `rgb(${group & 4 ? base * 2 : base} ${group & 2 ? base * 2 : base} ${group & 1 ? base * 2 : base})`;
        ctx.beginPath();
        for (let i = 0; i < groups[group].length * (.55 + quality * .45); i++) {
          const [x0, y0, z0, dx, dy, dz] = groups[group][i];
          const amplitude = .02 + scatter * .85;
          const x = x0 + dx * amplitude;
          const y = y0 + dy * amplitude;
          const z = z0 + dz * amplitude;
          const ax = x * cyRot - z * sy;
          const az = x * sy + z * cyRot;
          const ay = y * cxRot - az * sx;
          const depth = Math.max(.65, 1 + (y * sx + az * cxRot) * .17);
          ctx.rect(cx + (ax * czRot - ay * sz) * horizontal / depth,
            cy - (ax * sz + ay * czRot) * vertical / depth, dotSize, dotSize);
        }
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    },
  };
}

export function createCanvasWakeRenderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  fitCanvas(canvas);
  let quality = 1;
  return {
    basic: true,
    setQuality(value) { quality = value; },
    draw({ pose, span, movement, warmth, presence, persistence, time }) {
      const { width, height } = canvas;
      ctx.fillStyle = `rgba(1,3,7,${Math.max(.04, 1 - persistence)})`;
      ctx.fillRect(0, 0, width, height);
      if (presence < .008) {
        ctx.fillStyle = "#010307";
        ctx.fillRect(0, 0, width, height);
        return;
      }
      const warm = warmth;
      const rings = Math.ceil(8 + quality * 11);
      const points = [[0, 1], [4, 5], [8, 9], [10, 11], [6, 7], [2, 3]];
      for (let ring = 1; ring <= rings; ring++) {
        const spread = ring / rings;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const t = i / 72 * points.length;
          const a = points[Math.floor(t) % points.length];
          const b = points[(Math.floor(t) + 1) % points.length];
          const mix = t % 1;
          const phase = i / 72 * 2 * Math.PI;
          const ripple = Math.sin(phase * 4 + spread * 13 + time * 2) * (.016 + movement * .04);
          const x = pose[a[0]] * (1 - mix) + pose[b[0]] * mix + Math.cos(phase) * spread * (.13 + span * .12 + ripple);
          const y = pose[a[1]] * (1 - mix) + pose[b[1]] * mix + Math.sin(phase) * spread * (.22 + ripple);
          if (i === 0) ctx.moveTo(x * width, (1 - y) * height);
          else ctx.lineTo(x * width, (1 - y) * height);
        }
        ctx.closePath();
        ctx.lineWidth = Math.max(.75, width / 640);
        ctx.strokeStyle = `rgba(${Math.round(29 + warm * 208)},${Math.round(115 - warm * 10)},${Math.round(229 - warm * 176)},${presence * (.28 - spread * .15)})`;
        ctx.stroke();
      }
    },
  };
}
