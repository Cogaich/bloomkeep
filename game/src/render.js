// Willowlight Garden — the garden renderer: sky, hills, the old willow, beds,
// the gardener with her watering can, Bess the giant bee, particles and weather.
// Painterly flat illustration: soft radial light, ink outlines, no gradients
// pretending to be 3D. The warm light is the brightest thing in every frame.

import { bedRect, clamp, SEASONS } from './config.js';
import { cropById } from './data.js';
import { drawPlant } from './plants.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGarden(ctx, state) {
  // HUD panels are drawn later, by hud.js; the garden keeps clear of the
  // top bar (0–49) and the bottom bar (424–480) so nothing overlaps.
  const S = SEASONS[state.season];
  const W = state.width;
  const H = state.height;
  // Sky: warm at the top in spring/summer/autumn, cool blue in winter, with
  // the light source as a soft radial glow.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, S.skyTop);
  sky.addColorStop(0.55, S.skyMid);
  sky.addColorStop(1, S.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Winter's warm light is a lantern glow at the left of the calendar panel,
  // so it stays visible instead of hiding behind the panel.
  const sunX = state.season === 3 ? 980 : 150;
  const sunY = state.season === 3 ? 70 : 62;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  glow.addColorStop(0, S.lightCore);
  glow.addColorStop(0.35, S.light);
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = S.lightCore;
  ellipse(ctx, sunX, sunY, 26, 26);
  // Distant hills + a treeline, painterly flat shapes.
  ctx.fillStyle = S.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.quadraticCurveTo(320, 84, 640, 122);
  ctx.quadraticCurveTo(960, 156, 1280, 104);
  ctx.lineTo(1280, 150);
  ctx.lineTo(0, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = S.hill;
  ctx.beginPath();
  ctx.moveTo(0, 148);
  ctx.quadraticCurveTo(420, 118, 820, 146);
  ctx.quadraticCurveTo(1080, 162, 1280, 138);
  ctx.lineTo(1280, 168);
  ctx.lineTo(0, 168);
  ctx.closePath();
  ctx.fill();
  drawWillow(ctx, state, S);
  drawBeds(ctx, state, S);
  drawGardener(ctx, state);
  drawBee(ctx, state);
  drawParticles(ctx, state);
  drawWeather(ctx, state, S);
  drawPopups(ctx, state);
}

function drawWillow(ctx, state, S) {
  // The old willow stands just left of the calendar panel, so its trunk,
  // drooping branches and the bee house stay visible: Bess lives here.
  const x = 1006;
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x, 168);
  ctx.quadraticCurveTo(x - 18, 110, x - 6, 58);
  ctx.stroke();
  ctx.strokeStyle = S.season === 3 ? '#7d9a6a' : '#4a8f3a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i += 1) {
    const bx = x - 14 - i * 9;
    ctx.beginPath();
    ctx.moveTo(bx + 8, 62 + i * 4);
    ctx.quadraticCurveTo(bx - 6, 96 + i * 6, bx + 2, 138 + i * 5);
    ctx.stroke();
  }
  // The bee house: a small round hive hanging from a branch.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x - 34, 96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x - 40, 92, 12, 3);
}

function drawBeds(ctx, state, S) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    const r = bedRect(i);
    // Soil colour tells the story: dark damp, pale dry, grey depleted.
    let soil = S.soil;
    if (bed.moisture < 25) soil = S.soilDry;
    if (bed.fertility < 25) soil = '#7a7568';
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    roundRect(ctx, r.x + 3, r.y + 5, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
    // Dry beds crack; fertile beds show fresh sprouts at the edges.
    if (bed.moisture < 25) {
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 30, r.y + 14);
      ctx.lineTo(r.x + 52, r.y + 30);
      ctx.lineTo(r.x + 44, r.y + 48);
      ctx.moveTo(r.x + 150, r.y + 10);
      ctx.lineTo(r.x + 168, r.y + 34);
      ctx.stroke();
    }
    if (bed.fertility >= 70 && !bed.crop) {
      ctx.fillStyle = '#5da24a';
      for (const sx of [r.x + 24, r.x + 200]) {
        ellipse(ctx, sx, r.y + r.h - 10, 5, 3);
      }
    }
    // Plants: three per bed, staggered, so a bed reads as a little crop row.
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const spots = [
        { x: r.cx - 62, y: r.y + r.h - 12 },
        { x: r.cx, y: r.y + r.h - 8 },
        { x: r.cx + 62, y: r.y + r.h - 12 },
      ];
      for (const sp of spots) drawPlant(ctx, crop, bed.stage, sp.x, sp.y, 1.05, state.time);
      if (bed.stage >= 4) {
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff3c4';
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 3;
        ctx.strokeText('READY', r.cx, r.y + 15);
        ctx.fillText('READY', r.cx, r.y + 15);
      }
      if (bed.wilt) {
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff5a3c';
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 3;
        ctx.strokeText('⚠ WILT', r.cx, r.y + 15);
        ctx.fillText('⚠ WILT', r.cx, r.y + 15);
      }
    }
    // Bell-cloche: a glass dome over the bed, glowing warm at dusk.
    if (bed.cloche) {
      const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      g.addColorStop(0, 'rgba(255, 220, 140, 0.5)');
      g.addColorStop(1, 'rgba(180, 220, 255, 0.28)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(r.cx, r.y + r.h, r.w / 2 - 4, r.h + 26, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Selected bed: a warm outline + moisture/fertility mini-bars.
    if (i === state.selectedBed) {
      ctx.strokeStyle = '#ffd23d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      roundRect(ctx, r.x + 8, r.y + r.h - 12, 60, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#5ab3ff';
      roundRect(ctx, r.x + 8, r.y + r.h - 12, 60 * (bed.moisture / 100), 7, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      roundRect(ctx, r.x + 74, r.y + r.h - 12, 60, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#7cc46a';
      roundRect(ctx, r.x + 74, r.y + r.h - 12, 60 * (bed.fertility / 100), 7, 3);
      ctx.fill();
    }
  }
  // Companion links: golden shimmer between friendly neighbours.
  ctx.strokeStyle = 'rgba(255, 210, 61, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const crop = cropById(bed.crop);
    const right = i % 5 < 4 ? i + 1 : -1;
    if (right >= 0 && state.beds[right].crop === crop.friend) {
      const a = bedRect(i);
      const b = bedRect(right);
      ctx.beginPath();
      ctx.moveTo(a.cx + 40, a.cy - 18);
      ctx.lineTo(b.cx - 40, b.cy - 18);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const x = g.x;
  const y = g.y;
  // Soft shadow, then a small gardener: straw hat, green apron, boots.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ellipse(ctx, x, y + 2, 26, 7);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(x - 7, y - 26, 14, 26);
  ctx.fillStyle = '#4a8f3a';
  roundRect(ctx, x - 11, y - 24, 22, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 30, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x, y - 36, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.arc(x, y - 38, 8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x - 12, y - 4, 8, 6);
  ctx.fillRect(x + 4, y - 4, 8, 6);
  // The watering can, always in hand: the required prop, unmistakable.
  const canX = x + 16 * g.face;
  ctx.fillStyle = '#5ab3e8';
  roundRect(ctx, canX - 9, y - 22, 20, 13, 4);
  ctx.fill();
  ctx.strokeStyle = '#2f7ab0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canX + 9, y - 18);
  ctx.lineTo(canX + 20, y - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canX - 9, y - 18, 5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  if (g.watering || state.tool === 'water') {
    // Droplet arc from the spout toward the selected bed.
    const bed = bedRect(state.selectedBed);
    const tx = bed.cx;
    const ty = bed.cy;
    for (let i = 0; i < 7; i += 1) {
      const t = i / 7;
      const px = canX + 20 + (tx - canX - 20) * t;
      const py = (y - 26) + (ty - (y - 26)) * t - Math.sin(t * Math.PI) * 26;
      ctx.fillStyle = i % 2 ? '#7cc9ff' : '#bfe6ff';
      ctx.beginPath();
      ctx.arc(px, py, 3.4 - t, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBee(ctx, state) {
  const bee = state.bee;
  const bob = Math.sin(state.time * 3) * 4;
  const x = bee.x;
  const y = bee.y + bob;
  // Bess, the giant bumblebee: the oversized friendly silhouette in every shot.
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ellipse(ctx, x, y + 34, 34, 8);
  const flap = Math.sin(state.time * 22) * 0.5;
  ctx.fillStyle = 'rgba(220, 235, 255, 0.85)';
  ctx.save();
  ctx.translate(x - 6, y - 18);
  ctx.rotate(-0.5 - flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x + 8, y - 20);
  ctx.rotate(0.4 + flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffcf3d';
  ctx.beginPath();
  ctx.ellipse(x, y, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 16, y - 20, 9, 40);
  ctx.fillRect(x + 2, y - 21, 9, 42);
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(x + 30, y - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 33, y - 7, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + 34, y - 7, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 12);
  ctx.quadraticCurveTo(x + 34, y - 24, x + 40, y - 20);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(x + 40, y - 20, 3, 0, Math.PI * 2);
  ctx.fill();
  // Pollen trail while she visits a row.
  if (bee.pollen > 0) {
    ctx.fillStyle = 'rgba(255, 210, 61, 0.9)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 20 - i * 9, y + 16 + Math.sin(state.time * 4 + i) * 4, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  // A cream pill behind the name so it reads over soil and sky alike.
  ctx.fillStyle = 'rgba(255, 250, 238, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x - 24, y + 28, 48, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillText('BESS', x, y + 41);
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWeather(ctx, state, S) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(140, 180, 230, 0.7)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 26; i += 1) {
      const rx = ((i * 97 + state.time * 260) % 1300) - 10;
      const ry = ((i * 53 + state.time * 420) % 480);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 16);
      ctx.stroke();
    }
  } else if (state.weather === 'frost' || state.season === 3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 22; i += 1) {
      const sx = ((i * 113 + state.time * 18) % 1300) - 10;
      const sy = ((i * 71 + state.time * 34) % 480);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.weather === 'heat') {
    ctx.fillStyle = 'rgba(255, 200, 90, 0.10)';
    ctx.fillRect(0, 0, 1280, 480);
  }
  // Frost crystals on un-cloched beds in winter.
  if (state.season === 3) {
    ctx.fillStyle = 'rgba(200, 225, 255, 0.5)';
    for (let i = 0; i < state.beds.length; i += 1) {
      if (state.beds[i].cloche) continue;
      const r = bedRect(i);
      ctx.fillRect(r.x + 6, r.y + 4, 26, 3);
      ctx.fillRect(r.x + r.w - 34, r.y + r.h - 8, 26, 3);
    }
  }
}

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px system-ui, sans-serif';
  for (const p of state.popups) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 4;
    const y = p.y - p.age * 34;
    ctx.strokeText(p.text, p.x, y);
    ctx.fillText(p.text, p.x, y);
  }
  ctx.globalAlpha = 1;
}
