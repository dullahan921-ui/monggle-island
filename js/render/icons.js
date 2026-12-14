// 아이템 도형 아이콘 63종 (DESIGN 8.2, 8.5)
// drawIcon(ctx, icon, x, y, size): [x, y, size, size] 정사각형 영역(왼쪽 위 기준)에 아이콘을 그린다.
// iconDataURL(icon, size): UI 목록용 data URL 문자열을 캐시해 반환한다.

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function eye(ctx, x, y, r = 0.038) {
  ctx.fillStyle = '#3d2e22';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

// 모든 shape 그리기 함수는 중심 (0, 0), 크기 1(-0.5 ~ +0.5) 좌표계에서 그린다.
const DRAWERS = {
  // ===== 물고기·해산물 (5) =====
  fish(ctx, c1, c2) {
    // 꼬리
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(-0.22, 0);
    ctx.lineTo(-0.44, -0.2);
    ctx.lineTo(-0.38, 0);
    ctx.lineTo(-0.44, 0.2);
    ctx.closePath();
    ctx.fill();
    // 등·배 지느러미
    ctx.beginPath();
    ctx.ellipse(-0.02, -0.2, 0.14, 0.09, -0.2, 0, Math.PI * 2);
    ctx.ellipse(0.02, 0.19, 0.1, 0.07, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // 몸통
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0.05, 0, 0.34, 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
    // 배 밝은빛
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath();
    ctx.ellipse(0.08, 0.08, 0.22, 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    // 줄무늬
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0.14, 0, 0.14, 2.3, 4.0);
    ctx.stroke();
    eye(ctx, 0.24, -0.04, 0.042);
  },

  fish_long(ctx, c1, c2) {
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(-0.28, 0);
    ctx.lineTo(-0.46, -0.14);
    ctx.lineTo(-0.46, 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-0.04, -0.13, 0.2, 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0.05, 0, 0.4, 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(0.08, 0.045, 0.28, 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, 0.31, -0.025, 0.034);
  },

  fish_flat(ctx, c1, c2) {
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(-0.25, 0);
    ctx.lineTo(-0.44, -0.16);
    ctx.lineTo(-0.44, 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0.05, 0, 0.33, 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // 점무늬
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(-0.05, -0.1, 0.05, 0, Math.PI * 2);
    ctx.arc(0.06, 0.11, 0.045, 0, Math.PI * 2);
    ctx.arc(-0.08, 0.09, 0.038, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, 0.22, -0.09, 0.036);
    eye(ctx, 0.25, 0.01, 0.032);
  },

  eel(ctx, c1, c2) {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.38, 0.18);
    ctx.bezierCurveTo(-0.22, -0.28, 0.08, 0.28, 0.34, -0.06);
    ctx.stroke();

    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.12;
    ctx.beginPath();
    ctx.moveTo(-0.36, 0.17);
    ctx.bezierCurveTo(-0.22, -0.26, 0.08, 0.26, 0.33, -0.06);
    ctx.stroke();
    eye(ctx, 0.33, -0.09, 0.032);
  },

  crab(ctx, c1, c2) {
    // 다리
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.05;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * 0.2, -0.02 + i * 0.1);
        ctx.lineTo(dir * 0.4, 0.04 + i * 0.11);
        ctx.stroke();
      }
      // 집게발
      ctx.beginPath();
      ctx.moveTo(dir * 0.16, -0.1);
      ctx.lineTo(dir * 0.3, -0.26);
      ctx.stroke();
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(dir * 0.32, -0.28, 0.1, dir > 0 ? 0.4 : Math.PI - 0.4, dir > 0 ? Math.PI * 1.85 : Math.PI * 2.55);
      ctx.lineTo(dir * 0.32, -0.28);
      ctx.closePath();
      ctx.fill();
    }
    // 등딱지
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.06, 0.26, 0.19, 0, 0, Math.PI * 2);
    ctx.fill();
    // 눈
    eye(ctx, -0.09, -0.1, 0.04);
    eye(ctx, 0.09, -0.1, 0.04);
  },

  // ===== 곤충 (12) =====
  bug_butterfly(ctx, c1, c2) {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.ellipse(dir * 0.21, -0.12, 0.21, 0.17, dir * -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.ellipse(dir * 0.17, 0.15, 0.15, 0.13, dir * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(dir * 0.22, -0.13, 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    // 몸통 & 더듬이
    ctx.fillStyle = '#4e3c2e';
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.055, 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4e3c2e';
    ctx.lineWidth = 0.025;
    ctx.beginPath();
    ctx.moveTo(-0.02, -0.2);
    ctx.quadraticCurveTo(-0.1, -0.35, -0.16, -0.34);
    ctx.moveTo(0.02, -0.2);
    ctx.quadraticCurveTo(0.1, -0.35, 0.16, -0.34);
    ctx.stroke();
  },

  bug_beetle(ctx, c1, c2) {
    // 다리
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.045;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      for (const yy of [-0.08, 0.08, 0.22]) {
        ctx.beginPath();
        ctx.moveTo(dir * 0.18, yy);
        ctx.lineTo(dir * 0.36, yy + 0.04);
        ctx.stroke();
      }
    }
    // 뿔
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.moveTo(0, -0.18);
    ctx.lineTo(0, -0.38);
    ctx.moveTo(-0.09, -0.38);
    ctx.lineTo(0, -0.32);
    ctx.lineTo(0.09, -0.38);
    ctx.stroke();
    // 몸통
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.08, 0.22, 0.27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0, -0.13, 0.17, 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // 광택선
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(0, -0.05);
    ctx.lineTo(0, 0.32);
    ctx.stroke();
  },

  bug_dragonfly(ctx, c1, c2) {
    // 투명 날개 4장
    ctx.fillStyle = 'rgba(220, 245, 255, 0.8)';
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.025;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 0.24, -0.1, 0.23, 0.07, dir * -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(dir * 0.21, 0.02, 0.19, 0.06, dir * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // 긴 꼬리 + 머리
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -0.2);
    ctx.lineTo(0, 0.38);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0, -0.24, 0.1, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, -0.06, -0.26, 0.045);
    eye(ctx, 0.06, -0.26, 0.045);
  },

  bug_cicada(ctx, c1, c2) {
    // 반투명 날개
    ctx.fillStyle = 'rgba(235, 245, 225, 0.72)';
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.025;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 0.17, 0.08, 0.12, 0.3, dir * -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.17, 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0, -0.18, 0.19, 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, -0.14, -0.2, 0.04);
    eye(ctx, 0.14, -0.2, 0.04);
  },

  bug_bee(ctx, c1, c2) {
    // 날개
    ctx.fillStyle = 'rgba(240, 250, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-0.08, -0.2, 0.14, 0.1, -0.35, 0, Math.PI * 2);
    ctx.ellipse(0.08, -0.2, 0.14, 0.1, 0.35, 0, Math.PI * 2);
    ctx.fill();
    // 몸통 (노랑 + 검정 줄무늬)
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.05, 0.28, 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.fillRect(-0.14, -0.13, 0.08, 0.36);
    ctx.fillRect(0.02, -0.13, 0.08, 0.36);
    // 침
    ctx.beginPath();
    ctx.moveTo(-0.27, 0.05);
    ctx.lineTo(-0.37, 0.05);
    ctx.lineTo(-0.27, 0.1);
    ctx.closePath();
    ctx.fill();
    eye(ctx, 0.18, 0.01, 0.038);
  },

  bug_ant(ctx, c1, c2) {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    for (const yy of [-0.08, 0.05, 0.18]) {
      ctx.beginPath();
      ctx.moveTo(-0.1, yy);
      ctx.lineTo(-0.3, yy + 0.05);
      ctx.moveTo(0.1, yy);
      ctx.lineTo(0.3, yy + 0.05);
      ctx.stroke();
    }
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, -0.22, 0.11, 0, Math.PI * 2);
    ctx.ellipse(0, 0, 0.09, 0.11, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0.22, 0.14, 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    // 더듬이
    ctx.beginPath();
    ctx.moveTo(-0.04, -0.32);
    ctx.lineTo(-0.14, -0.42);
    ctx.moveTo(0.04, -0.32);
    ctx.lineTo(0.14, -0.42);
    ctx.stroke();
  },

  bug_spider(ctx, c1, c2) {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.04;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const y0 = -0.12 + i * 0.09;
        ctx.beginPath();
        ctx.moveTo(dir * 0.12, y0);
        ctx.lineTo(dir * 0.3, y0 - 0.08);
        ctx.lineTo(dir * 0.42, y0 + 0.08);
        ctx.stroke();
      }
    }
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0.12, 0.18, 0, Math.PI * 2);
    ctx.arc(0, -0.1, 0.12, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, -0.05, -0.14, 0.032);
    eye(ctx, 0.05, -0.14, 0.032);
  },

  bug_snail(ctx, c1, c2) {
    // 몸통
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.04, 0.2, 0.34, 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    // 더듬이
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(0.26, 0.13);
    ctx.lineTo(0.35, -0.04);
    ctx.moveTo(0.2, 0.13);
    ctx.lineTo(0.25, -0.06);
    ctx.stroke();
    // 껍질
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(-0.08, 0.02, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 49, 28, 0.45)';
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.arc(-0.08, 0.02, 0.13, 0, Math.PI * 1.7);
    ctx.stroke();
  },

  bug_firefly(ctx, c1, c2) {
    // 발광 엉덩이 후광
    ctx.fillStyle = 'rgba(255, 240, 110, 0.45)';
    ctx.beginPath();
    ctx.arc(-0.18, 0.18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff078';
    ctx.beginPath();
    ctx.arc(-0.18, 0.18, 0.11, 0, Math.PI * 2);
    ctx.fill();
    // 몸통 & 날개
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0.04, -0.02, 0.24, 0.13, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0.18, -0.18, 0.1, 0, Math.PI * 2);
    ctx.fill();
  },

  bug_grasshopper(ctx, c1, c2) {
    // 뒷다리 (접힌 모양)
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.055;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.02, 0.08);
    ctx.lineTo(-0.16, -0.18);
    ctx.lineTo(-0.34, 0.22);
    ctx.stroke();
    // 몸통
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0.02, 0.06, 0.32, 0.11, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // 머리
    ctx.beginPath();
    ctx.arc(0.28, -0.02, 0.11, 0, Math.PI * 2);
    ctx.fill();
    eye(ctx, 0.31, -0.05, 0.036);
  },

  bug_ladybug(ctx, c1, c2) {
    // 머리
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0, -0.22, 0.13, 0, Math.PI * 2);
    ctx.fill();
    // 빨간 등
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0.05, 0.28, 0, Math.PI * 2);
    ctx.fill();
    // 가운데 선과 점
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(0, -0.22);
    ctx.lineTo(0, 0.33);
    ctx.stroke();
    ctx.fillStyle = c2;
    for (const [px, py] of [[-0.12, -0.02], [0.12, -0.02], [-0.14, 0.16], [0.14, 0.16]]) {
      ctx.beginPath();
      ctx.arc(px, py, 0.052, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  bug_moth(ctx, c1, c2) {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, -0.16);
      ctx.quadraticCurveTo(dir * 0.44, -0.22, dir * 0.36, 0.14);
      ctx.quadraticCurveTo(dir * 0.14, 0.28, 0, 0.16);
      ctx.closePath();
      ctx.fill();
      // 날개 무늬 눈알 점
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(dir * 0.22, 0, 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.08, 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  // ===== 화석 (4) =====
  fossil(ctx, c1, c2) {
    // 둥근 바위 속 소용돌이 화석
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.06;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.8; a += 0.2) {
      const r = 0.03 + a * 0.022;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  },

  bone(ctx, c1, c2) {
    ctx.save();
    ctx.rotate(-0.6);
    ctx.fillStyle = c1;
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    rr(ctx, -0.28, -0.08, 0.56, 0.16, 0.06);
    ctx.fill();
    for (const [bx, by] of [[-0.28, -0.09], [-0.28, 0.09], [0.28, -0.09], [0.28, 0.09]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 0.095, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  ammonite(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.04;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 0.1, Math.sin(a) * 0.1);
      ctx.lineTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 0.18, 0, Math.PI * 1.8);
    ctx.stroke();
  },

  amber(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0, -0.4);
    ctx.bezierCurveTo(0.32, -0.3, 0.38, 0.15, 0.16, 0.36);
    ctx.bezierCurveTo(-0.1, 0.44, -0.36, 0.22, -0.32, -0.1);
    ctx.bezierCurveTo(-0.28, -0.32, -0.12, -0.4, 0, -0.4);
    ctx.closePath();
    ctx.fill();
    // 속 작은 곤충 실루엣
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.07, 0.12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // 광택
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-0.12, -0.16, 0.07, 0.12, 0.3, 0, Math.PI * 2);
    ctx.fill();
  },

  // ===== 재료 (7) =====
  wood(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.36, -0.22, 0.72, 0.44, 0.09);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.moveTo(-0.34, -0.04);
    ctx.lineTo(0.34, -0.04);
    ctx.moveTo(-0.34, 0.1);
    ctx.lineTo(0.34, 0.1);
    ctx.stroke();
  },

  log(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.18, 0.64, 0.36, 0.12);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.24, 0, 0.13, 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.ellipse(0.24, 0, 0.07, 0.1, 0, 0, Math.PI * 2);
    ctx.stroke();
  },

  stone(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(-0.32, 0.18);
    ctx.quadraticCurveTo(-0.38, -0.12, -0.12, -0.28);
    ctx.quadraticCurveTo(0.2, -0.34, 0.36, -0.06);
    ctx.quadraticCurveTo(0.4, 0.24, 0.14, 0.3);
    ctx.quadraticCurveTo(-0.18, 0.34, -0.32, 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(-0.08, -0.1, 0.14, 0.08, -0.3, 0, Math.PI * 2);
    ctx.fill();
  },

  ore(ctx, c1, c2) {
    // 각진 철광석 덩어리
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(-0.32, 0.14);
    ctx.lineTo(-0.22, -0.24);
    ctx.lineTo(0.12, -0.32);
    ctx.lineTo(0.36, -0.04);
    ctx.lineTo(0.24, 0.28);
    ctx.lineTo(-0.14, 0.32);
    ctx.closePath();
    ctx.fill();
    // 금속 광택 면
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.18);
    ctx.lineTo(0.1, -0.24);
    ctx.lineTo(0.18, 0.02);
    ctx.lineTo(-0.08, 0.04);
    ctx.closePath();
    ctx.fill();
  },

  clay(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.08, 0.34, 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(-0.06, -0.08, 0.2, 0.14, -0.2, 0, Math.PI * 2);
    ctx.fill();
  },

  branch(ctx, c1, c2) {
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.26);
    ctx.lineTo(0.34, -0.24);
    ctx.moveTo(-0.02, 0.02);
    ctx.lineTo(-0.16, -0.22);
    ctx.moveTo(0.1, -0.08);
    ctx.lineTo(0.28, 0.06);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.32, -0.28, 0.09, 0.05, -0.5, 0, Math.PI * 2);
    ctx.fill();
  },

  weed(ctx, c1, c2) {
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.08;
    ctx.lineCap = 'round';
    for (const [tx, ty] of [[-0.24, -0.22], [-0.04, -0.34], [0.16, -0.28], [0.28, -0.12]]) {
      ctx.beginPath();
      ctx.moveTo(0, 0.3);
      ctx.quadraticCurveTo(tx * 0.4, 0.02, tx, ty);
      ctx.stroke();
    }
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0, 0.3, 0.22, 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  // ===== 과일 (3) =====
  fruit_round(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0.06, 0.31, 0, Math.PI * 2);
    ctx.fill();
    // 하이라이트
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-0.12, -0.04, 0.08, 0.12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // 꼭지 & 잎
    ctx.strokeStyle = '#6b4f3a';
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.moveTo(0, -0.22);
    ctx.lineTo(0.03, -0.36);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.14, -0.3, 0.12, 0.06, -0.3, 0, Math.PI * 2);
    ctx.fill();
  },

  fruit_pear(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0.14, 0.26, 0, Math.PI * 2);
    ctx.arc(0, -0.12, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4f3a';
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.moveTo(0, -0.26);
    ctx.lineTo(0.02, -0.38);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.12, -0.32, 0.11, 0.055, -0.3, 0, Math.PI * 2);
    ctx.fill();
  },

  fruit_citrus(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.06, 0.32, 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    // 껍질 점
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-0.12, -0.02, 0.04, 0, Math.PI * 2);
    ctx.arc(0.14, 0.12, 0.03, 0, Math.PI * 2);
    ctx.fill();
    // 잎 2장
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(-0.1, -0.26, 0.11, 0.055, 0.35, 0, Math.PI * 2);
    ctx.ellipse(0.1, -0.26, 0.11, 0.055, -0.35, 0, Math.PI * 2);
    ctx.fill();
  },

  // ===== 조개 (3) =====
  shell_spiral(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0, -0.38);
    ctx.quadraticCurveTo(0.32, 0.02, 0.18, 0.34);
    ctx.quadraticCurveTo(0, 0.42, -0.18, 0.34);
    ctx.quadraticCurveTo(-0.32, 0.02, 0, -0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.045;
    for (const yy of [-0.14, 0.04, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(-0.18, yy);
      ctx.quadraticCurveTo(0, yy + 0.08, 0.18, yy);
      ctx.stroke();
    }
  },

  shell_fan(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0, 0.32);
    ctx.arc(0, 0.14, 0.34, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.03;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0.28);
      ctx.lineTo(i * 0.13, -0.16);
      ctx.stroke();
    }
  },

  shell_round(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.04, 0.34, 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.arc(0, 0.08, 0.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  },

  // ===== 꽃·씨앗·묘목·돈·레시피 (5) =====
  flower(ctx, c1, c2) {
    ctx.fillStyle = c1;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c2 || '#ffe066';
    ctx.beginPath();
    ctx.arc(0, 0, 0.12, 0, Math.PI * 2);
    ctx.fill();
  },

  seed_bag(ctx, c1, c2) {
    ctx.fillStyle = '#f2e0b6';
    rr(ctx, -0.26, -0.32, 0.52, 0.64, 0.08);
    ctx.fill();
    ctx.fillStyle = c1;
    ctx.fillRect(-0.26, -0.32, 0.52, 0.16);
    // 앞면 작은 꽃 무늬
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0, 0.06, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0, 0.06, 0.05, 0, Math.PI * 2);
    ctx.fill();
  },

  sapling(ctx, c1, c2) {
    ctx.strokeStyle = c2 || '#8c6239';
    ctx.lineWidth = 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0.34);
    ctx.lineTo(0, -0.1);
    ctx.stroke();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(-0.15, -0.14, 0.17, 0.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(0.15, -0.18, 0.17, 0.1, 0.5, 0, Math.PI * 2);
    ctx.fill();
  },

  money_bag(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0.1, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // 윗부분 묶음
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.16);
    ctx.lineTo(-0.2, -0.34);
    ctx.lineTo(0.2, -0.34);
    ctx.lineTo(0.14, -0.16);
    ctx.closePath();
    ctx.fill();
    // 리본 끈
    ctx.fillStyle = c2;
    rr(ctx, -0.18, -0.2, 0.36, 0.08, 0.04);
    ctx.fill();
    // 도토리 문양
    ctx.fillStyle = '#7a4b24';
    ctx.beginPath();
    ctx.arc(0, 0.12, 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#573316';
    ctx.beginPath();
    ctx.arc(0, 0.08, 0.11, Math.PI, Math.PI * 2);
    ctx.fill();
  },

  recipe(ctx, c1, c2) {
    ctx.fillStyle = '#fff6dc';
    rr(ctx, -0.3, -0.34, 0.6, 0.68, 0.08);
    ctx.fill();
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.05;
    ctx.stroke();
    // 카드 상단 리본 & 줄
    ctx.fillStyle = c2;
    ctx.fillRect(-0.22, -0.22, 0.44, 0.1);
    ctx.fillStyle = '#b99d74';
    ctx.fillRect(-0.2, -0.02, 0.4, 0.05);
    ctx.fillRect(-0.2, 0.1, 0.3, 0.05);
    ctx.fillRect(-0.2, 0.22, 0.34, 0.05);
  },

  // ===== 도구 (5) =====
  tool_net(ctx, c1, c2) {
    // 손잡이
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.34);
    ctx.lineTo(0.04, -0.04);
    ctx.stroke();
    // 그물망
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.arc(0.17, -0.17, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 그물 격자
    ctx.strokeStyle = 'rgba(130, 155, 165, 0.5)';
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(0.02, -0.17);
    ctx.lineTo(0.32, -0.17);
    ctx.moveTo(0.17, -0.32);
    ctx.lineTo(0.17, -0.02);
    ctx.stroke();
  },

  tool_rod(ctx, c1, c2) {
    // 대
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.075;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.34);
    ctx.quadraticCurveTo(-0.08, -0.18, 0.28, -0.32);
    ctx.stroke();
    // 줄 + 찌
    ctx.strokeStyle = '#cfdce6';
    ctx.lineWidth = 0.025;
    ctx.beginPath();
    ctx.moveTo(0.28, -0.32);
    ctx.lineTo(0.28, 0.14);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0.28, 0.18, 0.085, 0, Math.PI * 2);
    ctx.fill();
  },

  tool_shovel(ctx, c1, c2) {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.085;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.32, 0.32);
    ctx.lineTo(0.12, -0.12);
    ctx.stroke();
    // 삽날
    ctx.save();
    ctx.translate(0.2, -0.2);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.16);
    ctx.lineTo(0.14, -0.16);
    ctx.lineTo(0.12, 0.08);
    ctx.quadraticCurveTo(0, 0.24, -0.12, 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  tool_axe(ctx, c1, c2) {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.32, 0.34);
    ctx.lineTo(0.22, -0.22);
    ctx.stroke();
    // 도끼날
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0.06, -0.18);
    ctx.lineTo(0.26, -0.34);
    ctx.quadraticCurveTo(0.38, -0.06, 0.18, 0.1);
    ctx.lineTo(0.04, -0.04);
    ctx.closePath();
    ctx.fill();
  },

  tool_can(ctx, c1, c2) {
    // 물뿌리개 주둥이
    ctx.strokeStyle = c1;
    ctx.lineWidth = 0.08;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.14, 0.08);
    ctx.lineTo(0.36, -0.16);
    ctx.stroke();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(0.38, -0.18, 0.08, 0.05, 0.8, 0, Math.PI * 2);
    ctx.fill();
    // 손잡이
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.065;
    ctx.beginPath();
    ctx.arc(-0.16, 0.04, 0.18, Math.PI * 0.5, Math.PI * 1.7);
    ctx.stroke();
    // 몸통
    ctx.fillStyle = c1;
    rr(ctx, -0.2, -0.1, 0.38, 0.38, 0.09);
    ctx.fill();
  },

  // ===== 가구 (15) =====
  furn_chair(ctx, c1, c2) {
    // 등받이
    ctx.fillStyle = c1;
    rr(ctx, -0.2, -0.36, 0.4, 0.32, 0.08);
    ctx.fill();
    // 좌판
    ctx.fillStyle = c2;
    rr(ctx, -0.24, -0.04, 0.48, 0.14, 0.05);
    ctx.fill();
    // 다리
    ctx.fillStyle = c1;
    ctx.fillRect(-0.2, 0.1, 0.07, 0.26);
    ctx.fillRect(0.13, 0.1, 0.07, 0.26);
  },

  furn_table(ctx, c1, c2) {
    // 다리
    ctx.fillStyle = c2;
    ctx.fillRect(-0.3, 0.02, 0.08, 0.3);
    ctx.fillRect(0.22, 0.02, 0.08, 0.3);
    // 상판
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.16, 0.76, 0.22, 0.08);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    rr(ctx, -0.32, -0.12, 0.64, 0.06, 0.03);
    ctx.fill();
  },

  furn_bed(ctx, c1, c2) {
    // 프레임
    ctx.fillStyle = '#8d6644';
    rr(ctx, -0.38, -0.28, 0.76, 0.6, 0.08);
    ctx.fill();
    // 베개
    ctx.fillStyle = '#fff9ec';
    rr(ctx, -0.3, -0.22, 0.26, 0.18, 0.06);
    ctx.fill();
    // 이불
    ctx.fillStyle = c1;
    rr(ctx, -0.32, -0.02, 0.64, 0.28, 0.06);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.fillRect(-0.32, -0.02, 0.64, 0.08);
  },

  furn_lamp(ctx, c1, c2) {
    // 기둥 & 받침
    ctx.fillStyle = c2;
    ctx.fillRect(-0.04, 0, 0.08, 0.3);
    ctx.beginPath();
    ctx.ellipse(0, 0.32, 0.2, 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    // 갓
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(-0.16, -0.34);
    ctx.lineTo(0.16, -0.34);
    ctx.lineTo(0.28, 0.02);
    ctx.lineTo(-0.28, 0.02);
    ctx.closePath();
    ctx.fill();
  },

  furn_shelf(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.3, -0.38, 0.6, 0.76, 0.07);
    ctx.fill();
    ctx.fillStyle = c2;
    for (const yy of [-0.26, -0.02, 0.2]) {
      ctx.fillRect(-0.24, yy, 0.48, 0.14);
    }
    // 작은 책들
    ctx.fillStyle = '#eb7a6b';
    ctx.fillRect(-0.2, -0.24, 0.08, 0.12);
    ctx.fillStyle = '#6fb9e0';
    ctx.fillRect(-0.1, -0.24, 0.08, 0.12);
    ctx.fillStyle = '#7cc576';
    ctx.fillRect(0.06, 0, 0.1, 0.12);
  },

  furn_sofa(ctx, c1, c2) {
    // 등받이
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.26, 0.76, 0.34, 0.12);
    ctx.fill();
    // 좌판 & 팔걸이
    ctx.fillStyle = c2;
    rr(ctx, -0.32, 0, 0.64, 0.22, 0.08);
    ctx.fill();
    ctx.fillStyle = c1;
    rr(ctx, -0.42, -0.08, 0.14, 0.32, 0.06);
    ctx.fill();
    rr(ctx, 0.28, -0.08, 0.14, 0.32, 0.06);
    ctx.fill();
  },

  furn_plant(ctx, c1, c2) {
    // 화분
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(-0.2, 0.04);
    ctx.lineTo(0.2, 0.04);
    ctx.lineTo(0.15, 0.36);
    ctx.lineTo(-0.15, 0.36);
    ctx.closePath();
    ctx.fill();
    // 잎
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, -0.18, 0.12, 0.2, 0, 0, Math.PI * 2);
    ctx.ellipse(-0.16, -0.1, 0.16, 0.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(0.16, -0.1, 0.16, 0.1, 0.5, 0, Math.PI * 2);
    ctx.fill();
  },

  furn_rug(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(0, 0.04, 0.4, 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.ellipse(0, 0.04, 0.28, 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  },

  furn_frame(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.32, -0.32, 0.64, 0.64, 0.08);
    ctx.fill();
    ctx.fillStyle = '#fff9eb';
    rr(ctx, -0.23, -0.23, 0.46, 0.46, 0.04);
    ctx.fill();
    // 속 풍경
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(0, 0.06, 0.14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0.1, -0.1, 0.06, 0, Math.PI * 2);
    ctx.fill();
  },

  furn_clock(ctx, c1, c2) {
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(0, 0, 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(0, 0, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -0.18);
    ctx.moveTo(0, 0);
    ctx.lineTo(0.14, 0.06);
    ctx.stroke();
  },

  furn_box(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.32, -0.22, 0.64, 0.52, 0.07);
    ctx.fill();
    ctx.fillStyle = c2;
    rr(ctx, -0.35, -0.3, 0.7, 0.16, 0.06);
    ctx.fill();
    // 자물쇠
    ctx.fillStyle = '#ffe066';
    rr(ctx, -0.07, -0.16, 0.14, 0.14, 0.04);
    ctx.fill();
  },

  furn_tv(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.26, 0.76, 0.48, 0.08);
    ctx.fill();
    ctx.fillStyle = c2;
    rr(ctx, -0.3, -0.18, 0.6, 0.32, 0.05);
    ctx.fill();
    // 받침
    ctx.fillStyle = c1;
    ctx.fillRect(-0.08, 0.22, 0.16, 0.08);
    rr(ctx, -0.22, 0.28, 0.44, 0.07, 0.03);
    ctx.fill();
  },

  furn_desk(ctx, c1, c2) {
    // 서랍 다리
    ctx.fillStyle = c2;
    rr(ctx, -0.34, -0.02, 0.24, 0.34, 0.05);
    ctx.fill();
    ctx.fillRect(0.24, -0.02, 0.09, 0.34);
    // 상판
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.16, 0.76, 0.16, 0.06);
    ctx.fill();
    // 서랍 손잡이
    ctx.fillStyle = '#fff6dc';
    ctx.fillRect(-0.26, 0.07, 0.08, 0.04);
    ctx.fillRect(-0.26, 0.19, 0.08, 0.04);
  },

  furn_bench(ctx, c1, c2) {
    ctx.fillStyle = c2;
    ctx.fillRect(-0.32, 0.08, 0.08, 0.24);
    ctx.fillRect(0.24, 0.08, 0.08, 0.24);
    ctx.fillStyle = c1;
    rr(ctx, -0.38, -0.24, 0.76, 0.14, 0.05);
    ctx.fill();
    rr(ctx, -0.4, -0.04, 0.8, 0.14, 0.05);
    ctx.fill();
  },

  furn_stove(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.32, -0.26, 0.64, 0.6, 0.08);
    ctx.fill();
    // 화구
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(-0.14, -0.14, 0.08, 0, Math.PI * 2);
    ctx.arc(0.14, -0.14, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // 오븐 창
    ctx.fillStyle = '#4e423b';
    rr(ctx, -0.22, 0.02, 0.44, 0.24, 0.05);
    ctx.fill();
  },

  // ===== 벽지·바닥·병·선물 (4) =====
  wallpaper(ctx, c1, c2) {
    // 말린 벽지 롤
    ctx.fillStyle = c1;
    rr(ctx, -0.28, -0.28, 0.56, 0.58, 0.08);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.fillRect(-0.2, -0.24, 0.1, 0.5);
    ctx.fillRect(0.08, -0.24, 0.1, 0.5);
    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.ellipse(0, -0.28, 0.28, 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  floor(ctx, c1, c2) {
    // 마름모 바닥 타일 샘플
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.moveTo(0, -0.34);
    ctx.lineTo(0.38, 0);
    ctx.lineTo(0, 0.34);
    ctx.lineTo(-0.38, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.moveTo(-0.19, -0.17);
    ctx.lineTo(0.19, 0.17);
    ctx.moveTo(0.19, -0.17);
    ctx.lineTo(-0.19, 0.17);
    ctx.stroke();
  },

  bottle(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.18, -0.06, 0.36, 0.42, 0.1);
    ctx.fill();
    ctx.fillRect(-0.08, -0.26, 0.16, 0.22);
    // 코르크 마개
    ctx.fillStyle = c2;
    rr(ctx, -0.07, -0.36, 0.14, 0.12, 0.03);
    ctx.fill();
    // 속 말린 편지
    ctx.fillStyle = '#fff4d2';
    rr(ctx, -0.08, 0.04, 0.16, 0.24, 0.04);
    ctx.fill();
  },

  gift(ctx, c1, c2) {
    ctx.fillStyle = c1;
    rr(ctx, -0.3, -0.18, 0.6, 0.5, 0.07);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.fillRect(-0.07, -0.18, 0.14, 0.5);
    ctx.fillRect(-0.3, 0.02, 0.6, 0.12);
    // 리본 고리
    ctx.beginPath();
    ctx.ellipse(-0.12, -0.26, 0.12, 0.08, -0.3, 0, Math.PI * 2);
    ctx.ellipse(0.12, -0.26, 0.12, 0.08, 0.3, 0, Math.PI * 2);
    ctx.fill();
  },
};

const DEFAULT_COLORS = {
  fish: ['#7ba8c7', '#4e7794'],
  fish_long: ['#7eb5a6', '#4a7f72'],
  fish_flat: ['#c9a57a', '#8e6b46'],
  eel: ['#6f7b66', '#46503f'],
  crab: ['#e5735c', '#b34c38'],
  bug_butterfly: ['#f5b857', '#e58852'],
  bug_beetle: ['#6e5645', '#423126'],
  bug_dragonfly: ['#e36b5b', '#a84437'],
  bug_cicada: ['#9b8359', '#6b5737'],
  bug_bee: ['#f6cf4c', '#4b3b2d'],
  bug_ant: ['#5d483d', '#3a2b24'],
  bug_spider: ['#5f5866', '#3c3642'],
  bug_snail: ['#c99c6e', '#e5cfa8'],
  bug_firefly: ['#4a5248', '#2d332c'],
  bug_grasshopper: ['#88c468', '#5c9442'],
  bug_ladybug: ['#e85d56', '#3d302e'],
  bug_moth: ['#c4a882', '#7e664a'],
  fossil: ['#9c9487', '#6a6257'],
  bone: ['#f2ead8', '#c7baa1'],
  ammonite: ['#b8a992', '#756854'],
  amber: ['#e59d3c', '#7a4518'],
  wood: ['#c7935b', '#8d6033'],
  log: ['#9e6d42', '#e0be92'],
  stone: ['#9ea7ad', '#c5cdd2'],
  ore: ['#77828c', '#b6c2cc'],
  clay: ['#c47d5a', '#9e5d3e'],
  branch: ['#8d6442', '#7cc576'],
  weed: ['#75b865', '#558e49'],
  fruit_round: ['#eb6e62', '#69b865'],
  fruit_pear: ['#b8d166', '#69b865'],
  fruit_citrus: ['#f4a142', '#69b865'],
  shell_spiral: ['#f2cfc2', '#c89b8d'],
  shell_fan: ['#f5d9c6', '#cf9c84'],
  shell_round: ['#e3dcd5', '#b4aaa0'],
  flower: ['#f08ba8', '#ffe066'],
  seed_bag: ['#7cc576', '#f08ba8'],
  sapling: ['#7cc576', '#8d6442'],
  money_bag: ['#f2cf66', '#e07a5f'],
  recipe: ['#d4a46a', '#69b865'],
  tool_net: ['#7cc576', '#a87849'],
  tool_rod: ['#b28150', '#eb6e62'],
  tool_shovel: ['#9ea9b2', '#a87849'],
  tool_axe: ['#9ea9b2', '#a87849'],
  tool_can: ['#6fb9e0', '#4f92b8'],
  furn_chair: ['#c5925d', '#e8cfa6'],
  furn_table: ['#c5925d', '#96683a'],
  furn_bed: ['#7cc576', '#f7e5b5'],
  furn_lamp: ['#f7dd8b', '#9e7248'],
  furn_shelf: ['#b5804e', '#875b33'],
  furn_sofa: ['#eb8a7a', '#f7c1b5'],
  furn_plant: ['#69b865', '#c87e5a'],
  furn_rug: ['#e8a674', '#fff4d8'],
  furn_frame: ['#b5804e', '#7cc576'],
  furn_clock: ['#c5925d', '#5e4430'],
  furn_box: ['#c5925d', '#9c6c3e'],
  furn_tv: ['#636c75', '#95cce6'],
  furn_desk: ['#c5925d', '#9c6c3e'],
  furn_bench: ['#c5925d', '#875b33'],
  furn_stove: ['#e6e0d5', '#6e655d'],
  wallpaper: ['#f3d8cf', '#e3b4a6'],
  floor: ['#d9b382', '#b38958'],
  bottle: ['#9cd3e3', '#b88652'],
  gift: ['#f2a5b6', '#f5d25b'],
};

export const SUPPORTED_SHAPES = Object.freeze(Object.keys(DRAWERS));

export function drawIcon(ctx, icon, x, y, size) {
  if (!ctx || !size) return;
  const spec = typeof icon === 'string' ? { shape: icon } : (icon || {});
  const shape = DRAWERS[spec.shape] ? spec.shape : 'gift';
  const def = DEFAULT_COLORS[shape] || ['#c5925d', '#8a623c'];
  const c1 = spec.color || def[0];
  const c2 = spec.color2 || def[1];
  const sc = typeof spec.scale === 'number' && spec.scale > 0 ? spec.scale : 1;

  ctx.save();
  ctx.translate(x + size * 0.5, y + size * 0.5);
  ctx.scale(size * sc, size * sc);
  DRAWERS[shape](ctx, c1, c2);
  ctx.restore();
}

const urlCache = new Map();
const MAX_CACHE = 480;

export function iconDataURL(icon, size = 48) {
  if (typeof document === 'undefined') return '';
  const spec = typeof icon === 'string' ? { shape: icon } : (icon || {});
  const key = `${spec.shape || 'gift'}|${spec.color || ''}|${spec.color2 || ''}|${spec.scale ?? 1}|${size}`;
  const hit = urlCache.get(key);
  if (hit) return hit;

  const px = Math.max(16, Math.round(size * 2));
  const canvas = document.createElement('canvas');
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  if (ctx) drawIcon(ctx, spec, 0, 0, px);

  const url = canvas.toDataURL('image/png');
  canvas.width = canvas.height = 1;
  if (urlCache.size >= MAX_CACHE) {
    const firstKey = urlCache.keys().next().value;
    urlCache.delete(firstKey);
  }
  urlCache.set(key, url);
  return url;
}
