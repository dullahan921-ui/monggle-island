// 날씨 입자(비·눈·흐림), 시간대 밤 덮개·불빛, 상호작용 강조, 낚시 찌·물고기 그림자 (DESIGN 5.4, 6, 8.5)

export function drawHighlight(ctx, sx, sy, s, timeMs, fw = 1, fh = 1) {
  const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.006);
  const pad = s * (0.06 + pulse * 0.04);
  const boxW = s * Math.max(1, fw);
  const boxH = s * Math.max(1, fh);
  const x = sx - boxW * 0.5 + pad;
  const y = sy - boxH * 0.5 + pad;
  const w = boxW - pad * 2;
  const h = boxH - pad * 2;

  ctx.save();
  ctx.fillStyle = `rgba(255, 246, 178, ${0.14 + pulse * 0.12})`;
  ctx.strokeStyle = `rgba(255, 242, 140, ${0.72 + pulse * 0.25})`;
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, s * 0.18) : ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFishShadow(ctx, sx, sy, s, size = 3, timeMs = 0, seed = 0) {
  const clamped = Math.max(1, Math.min(6, size || 3));
  const len = s * (0.28 + clamped * 0.12);
  const wid = len * 0.38;
  const wag = Math.sin(timeMs * 0.005 + seed * 1.7) * 0.18;
  const angle = Math.sin(timeMs * 0.0009 + seed * 3.1) * 0.5;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(20, 56, 74, 0.48)';

  // 몸통 타원
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, wid * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 꼬리지느러미 (살짝 흔들림)
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.78, -wid * (0.48 + wag));
  ctx.lineTo(-len * 0.78, wid * (0.48 - wag));
  ctx.closePath();
  ctx.fill();

  // 크기 6+에만 등지느러미 표시 (DESIGN 5.4)
  if (clamped >= 6) {
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -wid * 0.35);
    ctx.lineTo(-len * 0.08, -wid * 1.05);
    ctx.lineTo(-len * 0.22, -wid * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawBobber(ctx, sx, sy, s, state = 'idle', timeMs = 0) {
  const t = timeMs * 0.001;
  const isNibble = state === 'nibble';
  const isBite = state === 'bite';
  const bobY = isBite
    ? s * 0.16
    : isNibble
      ? Math.sin(t * 22) * s * 0.07
      : Math.sin(t * 4) * s * 0.035;

  ctx.save();
  ctx.translate(sx, sy);

  // 물결 고리
  const ringSpeed = isBite ? 2.4 : isNibble ? 1.8 : 0.7;
  const ringPhase = (t * ringSpeed) % 1;
  ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - ringPhase) * (isBite ? 0.9 : 0.6)})`;
  ctx.lineWidth = Math.max(1.5, s * (isBite ? 0.07 : 0.045));
  ctx.beginPath();
  ctx.ellipse(0, s * 0.06, s * (0.14 + ringPhase * (isBite ? 0.55 : 0.32)), s * (0.08 + ringPhase * (isBite ? 0.3 : 0.16)), 0, 0, Math.PI * 2);
  ctx.stroke();

  // 덥석 시 물방울 튐!
  if (isBite) {
    ctx.fillStyle = 'rgba(235, 250, 255, 0.9)';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 5;
      const r = s * (0.24 + (ringPhase * 0.25));
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, -Math.abs(Math.sin(a)) * r * 0.9 - s * 0.08, s * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 찌 본체 (빨간 위 + 하얀 아래)
  const r = s * 0.16;
  ctx.translate(0, bobY);
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#ee5f53';
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
  ctx.fill();

  // 안테나
  ctx.strokeStyle = '#5e4430';
  ctx.lineWidth = Math.max(1.5, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(0, -r * 1.9);
  ctx.stroke();

  ctx.fillStyle = '#ffe169';
  ctx.beginPath();
  ctx.arc(0, -r * 2, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWeather(ctx, width, height, weather, timeMs) {
  if (!weather || weather === 'sunny') return;

  if (weather === 'cloudy') {
    ctx.fillStyle = 'rgba(182, 198, 214, 0.16)';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const t = timeMs * 0.001;
  if (weather === 'rain') {
    ctx.fillStyle = 'rgba(72, 102, 134, 0.16)';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(215, 238, 255, 0.58)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    const count = Math.min(110, Math.max(45, Math.round((width * height) / 7000)));
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const seedX = ((i * 197.3) % 1000) / 1000;
      const seedY = ((i * 419.7) % 1000) / 1000;
      const speed = 1.15 + (i % 5) * 0.12;
      const x = ((seedX * width - t * 140 * speed) % (width + 80) + (width + 80)) % (width + 80) - 40;
      const y = ((seedY * height + t * 520 * speed) % (height + 60)) - 30;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 18);
    }
    ctx.stroke();
    return;
  }

  if (weather === 'snow') {
    ctx.fillStyle = 'rgba(225, 238, 250, 0.1)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    const count = Math.min(90, Math.max(36, Math.round((width * height) / 9000)));
    for (let i = 0; i < count; i++) {
      const seedX = ((i * 271.1) % 1000) / 1000;
      const seedY = ((i * 613.9) % 1000) / 1000;
      const speed = 0.55 + (i % 4) * 0.16;
      const sway = Math.sin(t * 1.4 + i) * 18;
      const x = ((seedX * width + sway) % width + width) % width;
      const y = ((seedY * height + t * 68 * speed) % (height + 20)) - 10;
      const r = 2 + (i % 3) * 1.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// 시간대 밝기 덮개(저녁 노을 + 밤 파란 덮개) + 가로등/건물 불빛
export function drawLighting(ctx, width, height, light = 1, lights = []) {
  const clamped = Math.max(0.35, Math.min(1, light ?? 1));
  if (clamped >= 0.99) return;

  // 저녁 노을빛 (0.55~0.95 사이)
  if (clamped > 0.5 && clamped < 0.98) {
    const eveningStrength = Math.sin(((clamped - 0.5) / 0.48) * Math.PI);
    ctx.fillStyle = `rgba(255, 146, 78, ${(eveningStrength * 0.18).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // 밤 파란 덮개
  const darkness = (1 - clamped) / (1 - 0.35); // 0(낮) ~ 1(한밤)
  const nightAlpha = darkness * 0.52;
  if (nightAlpha > 0.01) {
    ctx.fillStyle = `rgba(22, 34, 72, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // 어두울 때 불빛(가로등·창문 등) 따뜻한 광원 효과
  if (darkness > 0.25 && lights.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const src of lights) {
      const grad = ctx.createRadialGradient(src.x, src.y, src.r * 0.08, src.x, src.y, src.r);
      const a = Math.min(0.65, darkness * (src.intensity ?? 0.55));
      grad.addColorStop(0, `rgba(255, 232, 160, ${a.toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(255, 198, 108, ${(a * 0.42).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(src.x, src.y, src.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
