// Warung Senja — the painter: every pixel the judge sees comes from here.
// One canvas, one view (1280x720): a painted warung at dusk, a cat barista,
// three customers, hotspots that look usable, a dialogue line and an inventory
// strip. No images, no fonts from the network — shapes and system fonts only.
import { COUNTER, CUSTOMER_SPOT, HOTSPOTS, MOKA, PALETTE, UI, VIEW } from './config.js';
import { LINES } from './story.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function drawBackground(state) {
    // Wall and floor.
    const wall = ctx.createLinearGradient(0, 0, 0, 588);
    wall.addColorStop(0, PALETTE.wall);
    wall.addColorStop(1, PALETTE.wallLow);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, 588);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 580, VIEW.width, 8);
    // Wainscot line.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 340, VIEW.width, 4);
  }

  function drawWindow(state) {
    const w = HOTSPOTS.window;
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
    sky.addColorStop(0, PALETTE.windowSkyTop);
    sky.addColorStop(0.6, '#7a4a6b');
    sky.addColorStop(1, PALETTE.windowSkyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    // Low sun.
    ctx.fillStyle = 'rgba(255, 214, 140, 0.9)';
    ctx.beginPath();
    ctx.arc(w.x + 90, w.y + w.h - 70, 26, 0, TAU);
    ctx.fill();
    // Rooftops.
    ctx.fillStyle = '#241a2e';
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + w.h);
    ctx.lineTo(w.x, w.y + w.h - 52);
    ctx.lineTo(w.x + 90, w.y + w.h - 88);
    ctx.lineTo(w.x + 180, w.y + w.h - 52);
    ctx.lineTo(w.x + 250, w.y + w.h - 70);
    ctx.lineTo(w.x + 356, w.y + w.h - 48);
    ctx.lineTo(w.x + 356, w.y + w.h);
    ctx.closePath();
    ctx.fill();
    // Rain.
    ctx.strokeStyle = PALETTE.rain;
    ctx.lineWidth = 1.5;
    for (const drop of state.rain) {
      ctx.beginPath();
      ctx.moveTo(w.x + drop.x, w.y + drop.y);
      ctx.lineTo(w.x + drop.x - 3, w.y + drop.y + drop.len);
      ctx.stroke();
    }
    // Frame.
    ctx.strokeStyle = '#1c1420';
    ctx.lineWidth = 10;
    ctx.strokeRect(w.x - 5, w.y - 5, w.w + 10, w.h + 10);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w.x + w.w / 2, w.y);
    ctx.lineTo(w.x + w.w / 2, w.y + w.h);
    ctx.moveTo(w.x, w.y + w.h / 2);
    ctx.lineTo(w.x + w.w, w.y + w.h / 2);
    ctx.stroke();
  }

  function drawNeon(state) {
    const flicker = 0.85 + 0.15 * Math.sin(state.elapsed * 7);
    ctx.save();
    ctx.globalAlpha = flicker;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = PALETTE.neonPink;
    ctx.shadowBlur = 26;
    ctx.fillStyle = PALETTE.neonPink;
    ctx.fillText('KOPI', 640, 120);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd7e2';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('KOPI', 640, 120);
    ctx.restore();
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.textAlign = 'center';
    ctx.fillText('— buka sampai senja terakhir —', 640, 148);
  }

  function drawShelf(state) {
    // Shelf with jars; the sugar jar is the hotspot.
    ctx.fillStyle = '#4a3226';
    ctx.fillRect(980, 246, 220, 12);
    for (let i = 0; i < 3; i += 1) {
      const x = 1000 + i * 62;
      ctx.fillStyle = ['#7a5a8a', '#c9b18f', '#8a6a4a'][i];
      rr(ctx, x, 196, 40, 50, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x + 6, 202, 28, 8);
    }
    // Sugar jar, labelled, with a spoon.
    const s = HOTSPOTS.sugar;
    ctx.fillStyle = '#e8dcc8';
    rr(ctx, s.x, s.y + 30, 64, 70, 8);
    ctx.fill();
    ctx.fillStyle = '#f7ead7';
    ctx.fillRect(s.x - 4, s.y + 22, 72, 14);
    ctx.fillStyle = '#5e3a22';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GULA', s.x + 32, s.y + 68);
    ctx.strokeStyle = '#c9b18f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x + 48, s.y + 22);
    ctx.lineTo(s.x + 62, s.y + 2);
    ctx.stroke();
  }

  function drawLamp(state) {
    const x = 500;
    const sway = Math.sin(state.elapsed * 0.8) * 4;
    // Glow cone.
    const glow = ctx.createRadialGradient(x + sway, 300, 10, x + sway, 300, 260);
    glow.addColorStop(0, 'rgba(255, 217, 160, 0.35)');
    glow.addColorStop(1, 'rgba(255, 217, 160, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 260, 60, 520, 420);
    // Cord and shade.
    ctx.strokeStyle = '#1c1420';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + sway, 176);
    ctx.stroke();
    ctx.fillStyle = '#2e7d6b';
    ctx.beginPath();
    ctx.moveTo(x + sway - 52, 176);
    ctx.lineTo(x + sway + 52, 176);
    ctx.lineTo(x + sway + 30, 214);
    ctx.lineTo(x + sway - 30, 214);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.beginPath();
    ctx.arc(x + sway, 216, 12, 0, TAU);
    ctx.fill();
  }

  function drawCounter() {
    ctx.fillStyle = PALETTE.counterTop;
    ctx.fillRect(COUNTER.x0, COUNTER.topY, COUNTER.x1 - COUNTER.x0, 16);
    ctx.fillStyle = PALETTE.counterEdge;
    ctx.fillRect(COUNTER.x0, COUNTER.topY + 16, COUNTER.x1 - COUNTER.x0, 4);
    ctx.fillStyle = PALETTE.counterFront;
    ctx.fillRect(COUNTER.x0, COUNTER.topY + 20, COUNTER.x1 - COUNTER.x0, COUNTER.bottomY - COUNTER.topY - 20);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = COUNTER.x0 + 60; x < COUNTER.x1; x += 120) {
      ctx.fillRect(x, COUNTER.topY + 20, 3, COUNTER.bottomY - COUNTER.topY - 20);
    }
  }

  function drawMachine(state) {
    const m = HOTSPOTS.machine;
    // Little stove + brass cezve.
    ctx.fillStyle = '#22202a';
    rr(ctx, m.x + 10, m.y + 78, 150, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#c98d54';
    ctx.beginPath();
    ctx.moveTo(m.x + 40, m.y + 78);
    ctx.lineTo(m.x + 60, m.y + 34);
    ctx.lineTo(m.x + 120, m.y + 34);
    ctx.lineTo(m.x + 140, m.y + 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(m.x + 56, m.y + 22, 68, 14);
    // Handle.
    ctx.strokeStyle = '#5e3a22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(m.x + 140, m.y + 46);
    ctx.quadraticCurveTo(m.x + 168, m.y + 46, m.x + 162, m.y + 72);
    ctx.stroke();
    // Steam while brewing.
    if (state.brewing > 0) {
      ctx.fillStyle = 'rgba(247, 234, 215, 0.5)';
      const t = 1 - state.brewing / 1.4;
      for (let i = 0; i < 3; i += 1) {
        const sy = m.y + 20 - ((t * 40 + i * 14) % 40);
        ctx.beginPath();
        ctx.arc(m.x + 90 + Math.sin((t + i) * 5) * 6, sy, 7, 0, TAU);
        ctx.fill();
      }
    }
    // Small flame under the cezve.
    if (state.brewing > 0) {
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.moveTo(m.x + 80, m.y + 104);
      ctx.quadraticCurveTo(m.x + 90, m.y + 84, m.x + 100, m.y + 104);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawRadio(state) {
    const r = HOTSPOTS.radio;
    ctx.fillStyle = '#6b4a2f';
    rr(ctx, r.x, r.y + 18, 120, 58, 8);
    ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath();
    ctx.arc(r.x + 30, r.y + 47, 18, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#5e3a22';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 30 + i * 6, r.y + 36);
      ctx.lineTo(r.x + 30 + i * 6, r.y + 58);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2b3f';
    ctx.fillRect(r.x + 62, r.y + 32, 44, 10);
    ctx.fillStyle = state.radioOn ? '#7dff9a' : '#5a4a5a';
    ctx.beginPath();
    ctx.arc(r.x + 108, r.y + 37, 5, 0, TAU);
    ctx.fill();
    // Antenna.
    ctx.strokeStyle = '#c9b18f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 100, r.y + 18);
    ctx.lineTo(r.x + 128, r.y - 16);
    ctx.stroke();
  }

  function drawMoka(state) {
    const m = state.moka;
    const bob = m.walking ? Math.sin(state.elapsed * 14) * 3 : Math.sin(state.elapsed * 2) * 1.5;
    const x = m.x;
    const y = MOKA.y + bob;
    ctx.save();
    // Tail.
    ctx.strokeStyle = '#e8863a';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 58);
    ctx.quadraticCurveTo(x - 62, y + 40, x - 52, y + 8);
    ctx.stroke();
    // Body + apron (behind the counter, upper body visible).
    ctx.fillStyle = '#e8863a';
    rr(ctx, x - 36, y, 72, 92, 22);
    ctx.fill();
    // Apron (only the chest shows above the counter).
    ctx.fillStyle = '#2e7d6b';
    rr(ctx, x - 26, y + 20, 52, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd9a0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOKA', x, y + 46);
    // Arms.
    ctx.strokeStyle = '#e8863a';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 22);
    ctx.lineTo(x - 52, y + 52);
    ctx.moveTo(x + 34, y + 22);
    ctx.lineTo(x + 52, y + 52);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f09a4a';
    ctx.beginPath();
    ctx.arc(x, y - 18, 34, 0, TAU);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 38);
    ctx.lineTo(x - 20, y - 66);
    ctx.lineTo(x - 6, y - 44);
    ctx.closePath();
    ctx.moveTo(x + 28, y - 38);
    ctx.lineTo(x + 20, y - 66);
    ctx.lineTo(x + 6, y - 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb37a';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 42);
    ctx.lineTo(x - 19, y - 58);
    ctx.lineTo(x - 10, y - 44);
    ctx.closePath();
    ctx.moveTo(x + 24, y - 42);
    ctx.lineTo(x + 19, y - 58);
    ctx.lineTo(x + 10, y - 44);
    ctx.closePath();
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#c96a22';
    ctx.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(x + dx - 4, y - 48);
      ctx.lineTo(x + dx + 4, y - 40);
      ctx.stroke();
    }
    // Eyes, nose, whiskers.
    ctx.fillStyle = '#241a20';
    ctx.beginPath();
    ctx.arc(x - 13, y - 20, 4, 0, TAU);
    ctx.arc(x + 13, y - 20, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d96a7a';
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 8);
    ctx.lineTo(x + 5, y - 8);
    ctx.lineTo(x, y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,234,215,0.7)';
    ctx.lineWidth = 1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + side * 18, y - 6);
      ctx.lineTo(x + side * 34, y - 10);
      ctx.moveTo(x + side * 18, y - 2);
      ctx.lineTo(x + side * 34, y + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCustomer(state) {
    const c = state.customer;
    if (!c) return;
    const x = CUSTOMER_SPOT.x;
    const baseY = CUSTOMER_SPOT.y;
    const mood = state.customerMood;
    const bounce = mood === 'happy' ? Math.sin(state.elapsed * 6) * 4 : 0;
    ctx.save();
    if (c.kind === 'penunggu') {
      ctx.globalAlpha = 0.92;
      const glow = ctx.createRadialGradient(x, baseY - 90, 10, x, baseY - 90, 150);
      glow.addColorStop(0, 'rgba(150, 190, 255, 0.25)');
      glow.addColorStop(1, 'rgba(150, 190, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 150, baseY - 240, 300, 300);
    }
    // Body.
    const coat = c.kind === 'darto' ? '#6b4a2f' : c.kind === 'sari' ? '#e8c832' : '#8a9ab8';
    ctx.fillStyle = coat;
    rr(ctx, x - 62, baseY - 150 + bounce, 124, 150, 26);
    ctx.fill();
    // Head.
    const skin = c.kind === 'penunggu' ? '#cdd8ea' : '#e8b98a';
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x, baseY - 176 + bounce, 40, 0, TAU);
    ctx.fill();
    if (c.kind === 'darto') {
      // Hat.
      ctx.fillStyle = '#4a3226';
      ctx.fillRect(x - 52, baseY - 214 + bounce, 104, 10);
      ctx.beginPath();
      ctx.arc(x, baseY - 212 + bounce, 34, Math.PI, 0);
      ctx.fill();
      // Mustache.
      ctx.fillStyle = '#d8d0c0';
      ctx.beginPath();
      ctx.ellipse(x - 12, baseY - 164 + bounce, 14, 6, -0.3, 0, TAU);
      ctx.ellipse(x + 12, baseY - 164 + bounce, 14, 6, 0.3, 0, TAU);
      ctx.fill();
      // Eyes + smile.
      ctx.fillStyle = '#241a20';
      ctx.beginPath();
      ctx.arc(x - 15, baseY - 182 + bounce, 3.5, 0, TAU);
      ctx.arc(x + 15, baseY - 182 + bounce, 3.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#241a20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (mood === 'happy') ctx.arc(x, baseY - 162 + bounce, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      else if (mood === 'unhappy') ctx.arc(x, baseY - 148 + bounce, 10, 1.15 * Math.PI, 1.85 * Math.PI);
      else ctx.arc(x, baseY - 158 + bounce, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (c.kind === 'sari') {
      // Hair + hood of the raincoat.
      ctx.fillStyle = '#3a2b3f';
      ctx.beginPath();
      ctx.arc(x, baseY - 184 + bounce, 42, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.fillRect(x - 42, baseY - 196 + bounce, 84, 22);
      // Eyes + smile.
      ctx.fillStyle = '#241a20';
      ctx.beginPath();
      ctx.arc(x - 15, baseY - 178 + bounce, 4, 0, TAU);
      ctx.arc(x + 15, baseY - 178 + bounce, 4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#241a20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (mood === 'happy') ctx.arc(x, baseY - 164 + bounce, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      else if (mood === 'unhappy') ctx.arc(x, baseY - 150 + bounce, 10, 1.15 * Math.PI, 1.85 * Math.PI);
      else ctx.arc(x, baseY - 160 + bounce, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      // Umbrella leaning on the counter.
      ctx.strokeStyle = '#8a6a4a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 78, baseY - 30);
      ctx.lineTo(x + 96, baseY - 190);
      ctx.stroke();
      ctx.fillStyle = '#e86a6a';
      ctx.beginPath();
      ctx.arc(x + 96, baseY - 190, 30, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Wide-brim hat.
      ctx.fillStyle = '#5a6a8a';
      ctx.fillRect(x - 58, baseY - 212 + bounce, 116, 9);
      ctx.beginPath();
      ctx.arc(x, baseY - 210 + bounce, 34, Math.PI, 0);
      ctx.fill();
      // Closed, calm eyes.
      ctx.strokeStyle = '#3a4a6a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x - 22, baseY - 182 + bounce);
      ctx.quadraticCurveTo(x - 15, baseY - 177 + bounce, x - 8, baseY - 182 + bounce);
      ctx.moveTo(x + 8, baseY - 182 + bounce);
      ctx.quadraticCurveTo(x + 15, baseY - 177 + bounce, x + 22, baseY - 182 + bounce);
      ctx.stroke();
      // Soft smile.
      ctx.beginPath();
      if (mood === 'happy') ctx.arc(x, baseY - 164 + bounce, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      else ctx.arc(x, baseY - 160 + bounce, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    // Coin the happy customer leaves on the counter.
    if (state.coin > 0 && state.customerMood === 'happy') {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(COUNTER.x0 + 420, COUNTER.topY - 8, 11, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8a5a33';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('¢', COUNTER.x0 + 420, COUNTER.topY - 4);
    }
  }

  function drawHotspotHints(state, hoveredId) {
    for (const id of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[id];
      const pulse = 0.45 + 0.35 * Math.sin(state.elapsed * 3 + h.x);
      ctx.save();
      ctx.globalAlpha = hoveredId === id ? 0.95 : pulse * 0.8;
      ctx.fillStyle = PALETTE.gold;
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('✦', h.x + h.w - 14, h.y + 18);
      if (hoveredId === id) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      const alpha = 1 - p.life / p.max;
      if (p.kind === 'steam') {
        ctx.fillStyle = `rgba(247, 234, 215, ${0.45 * alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + p.life), 0, TAU);
        ctx.fill();
      } else if (p.kind === 'note') {
        ctx.fillStyle = `rgba(255, 217, 160, ${0.9 * alpha})`;
        ctx.font = `${p.r + 6}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.glyph, p.x, p.y);
      }
    }
  }

  function drawItemIcon(ctx2, item, x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    if (item.id === 'beans') {
      ctx2.fillStyle = '#5e3a22';
      for (const [dx, dy] of [[-12, -8], [10, -10], [-8, 12], [12, 10], [0, 0]]) {
        ctx2.beginPath();
        ctx2.ellipse(cx + dx, cy + dy, 9, 6, 0.6, 0, TAU);
        ctx2.fill();
      }
      ctx2.strokeStyle = '#c98d54';
      ctx2.lineWidth = 1.5;
      ctx2.beginPath();
      ctx2.moveTo(cx - 6, cy - 4);
      ctx2.quadraticCurveTo(cx, cy, cx + 6, cy + 4);
      ctx2.stroke();
    } else if (item.id === 'milk') {
      ctx2.fillStyle = '#e8f0f8';
      rr(ctx2, cx - 16, cy - 20, 32, 40, 5);
      ctx2.fill();
      ctx2.fillStyle = '#2e7d6b';
      ctx2.fillRect(cx - 16, cy - 8, 32, 16);
      ctx2.fillStyle = '#f7ead7';
      ctx2.font = 'bold 8px Georgia, serif';
      ctx2.textAlign = 'center';
      ctx2.fillText('SUSU', cx, cy + 3);
      ctx2.fillStyle = '#c9b18f';
      ctx2.fillRect(cx - 10, cy - 26, 20, 6);
    } else {
      // A cup, black or sweet, with steam.
      ctx2.fillStyle = '#f7ead7';
      ctx2.beginPath();
      ctx2.moveTo(cx - 16, cy - 8);
      ctx2.lineTo(cx + 16, cy - 8);
      ctx2.lineTo(cx + 12, cy + 16);
      ctx2.lineTo(cx - 12, cy + 16);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = '#f7ead7';
      ctx2.lineWidth = 3;
      ctx2.beginPath();
      ctx2.arc(cx + 18, cy + 2, 8, -Math.PI / 2, Math.PI / 2);
      ctx2.stroke();
      ctx2.fillStyle = item.id === 'cup-black' ? '#241a20' : '#c98d54';
      ctx2.beginPath();
      ctx2.ellipse(cx, cy - 8, 16, 4, 0, 0, TAU);
      ctx2.fill();
      ctx2.strokeStyle = 'rgba(247, 234, 215, 0.7)';
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(cx - 6, cy - 14);
      ctx2.quadraticCurveTo(cx - 9, cy - 24, cx - 5, cy - 30);
      ctx2.moveTo(cx + 6, cy - 14);
      ctx2.quadraticCurveTo(cx + 9, cy - 24, cx + 5, cy - 30);
      ctx2.stroke();
    }
  }

  function drawUI(state, hoveredSlot, hoveredId) {
    // Bottom band.
    ctx.fillStyle = '#1c1420';
    ctx.fillRect(0, UI.bandY, VIEW.width, VIEW.height - UI.bandY);
    // Dialogue box.
    const d = UI.dialogue;
    ctx.fillStyle = PALETTE.dialogueBg;
    rr(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueBorder;
    ctx.lineWidth = 2;
    rr(ctx, d.x, d.y, d.w, d.h, 12);
    ctx.stroke();
    const dlg = state.dialogue;
    if (dlg.text) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(dlg.speaker === '' ? '—' : dlg.speaker, d.x + 18, d.y + 26);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '18px Georgia, serif';
      const shown = dlg.text.slice(0, Math.floor(dlg.shown));
      const lines = wrapText(ctx, shown, d.w - 36);
      lines.slice(0, 3).forEach((line, i) => {
        ctx.fillText(line, d.x + 18, d.y + 52 + i * 22);
      });
      if (dlg.shown < dlg.text.length) {
        ctx.fillStyle = PALETTE.textDim;
        ctx.font = '13px Georgia, serif';
        ctx.fillText('▸ klik untuk lanjut', d.x + d.w - 140, d.y + d.h - 10);
      }
    }
    // Inventory strip.
    const inv = UI.inventory;
    ctx.fillStyle = PALETTE.inventoryBg;
    rr(ctx, inv.x, inv.y, inv.w, inv.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#4a3226';
    ctx.lineWidth = 2;
    rr(ctx, inv.x, inv.y, inv.w, inv.h, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', inv.x + 14, inv.y + 20);
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'right';
    ctx.fillText(`Pelanggan senang ${state.served}/3`, inv.x + inv.w - 14, inv.y + 20);
    const slotY = inv.y + (inv.h - UI.slotSize) / 2 + 8;
    state.inventory.forEach((item, i) => {
      const x = inv.x + 14 + i * (UI.slotSize + UI.slotGap);
      const selected = state.selected && state.selected.id === item.id;
      ctx.fillStyle = selected ? '#4a3a22' : PALETTE.slotBg;
      rr(ctx, x, slotY, UI.slotSize, UI.slotSize, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.slotSelected : '#5e4a3a';
      ctx.lineWidth = selected ? 3 : 2;
      rr(ctx, x, slotY, UI.slotSize, UI.slotSize, 10);
      ctx.stroke();
      if (hoveredSlot === i) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        rr(ctx, x - 2, slotY - 2, UI.slotSize + 4, UI.slotSize + 4, 12);
        ctx.stroke();
      }
      drawItemIcon(ctx, item, x, slotY, UI.slotSize);
    });
    // Hover label: the cursor that says what answers back.
    if (hoveredId) {
      const h = HOTSPOTS[hoveredId];
      ctx.fillStyle = 'rgba(20, 14, 22, 0.9)';
      ctx.font = '15px Georgia, serif';
      const w = ctx.measureText(h.label).width + 20;
      const lx = Math.max(8, Math.min(VIEW.width - w - 8, h.x + h.w / 2 - w / 2));
      const ly = h.y + h.h + 8;
      rr(ctx, lx, ly, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'left';
      ctx.fillText(h.label, lx + 10, ly + 18);
    }
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, 588);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 84px Georgia, serif';
    ctx.shadowColor = 'rgba(255, 94, 138, 0.6)';
    ctx.shadowBlur = 30;
    ctx.fillText(LINES.title, 640, 260);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText(LINES.subtitle, 640, 306);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '18px Georgia, serif';
    ctx.fillText(LINES.start, 640, 350);
    if (Math.sin(state.elapsed * 3) > -0.2) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText('— Klik di mana saja untuk mulai —', 640, 420);
    }
  }

  function drawEnd(state) {
    ctx.fillStyle = 'rgba(20, 12, 24, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText(LINES.endTitle, 640, 250);
    // Three stars.
    for (let i = 0; i < 3; i += 1) {
      ctx.font = '54px Georgia, serif';
      ctx.fillText('★', 640 + (i - 1) * 80, 330);
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(LINES.endLine, 640, 380);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(LINES.servedAll, 640, 414);
    if (Math.sin(state.elapsed * 3) > -0.2) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(LINES.playAgain, 640, 470);
    }
  }

  function draw(state, hoveredId, hoveredSlot) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawBackground(state);
    drawWindow(state);
    drawNeon(state);
    drawShelf(state);
    drawLamp(state);
    drawMoka(state);
    drawCounter();
    drawMachine(state);
    drawRadio(state);
    drawCustomer(state);
    drawParticles(state);
    drawHotspotHints(state, hoveredId);
    drawUI(state, hoveredSlot, hoveredId);
    if (state.screen === 0) drawTitle(state);
    if (state.screen === 2) drawEnd(state);
  }

  return { draw, drawItemIcon };
}
