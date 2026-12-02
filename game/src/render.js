// Willowlight Garden — the garden renderer: sky, hills, the old willow, beds,
// the gardener with her watering can, Bess the giant bee, particles and weather.
// Painterly flat illustration: soft radial light, ink outlines, no gradients
// pretending to be 3D. The warm light is the brightest thing in every frame.
// The field is 1280x720, so the beds are tall (104 px) and the gardener and
// the bee are drawn large — nothing in the frame should read as a speck.
// v2: every bed carries a label — crop name + five stage dots on top, a
// moisture bar along its bottom edge — so a bed's state reads at a glance.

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
  // top bar (0–49) and the bottom bar (664–720) so nothing overlaps.
  const S = SEASONS[state.season];
  const W = state.width;
  const H = state.height;
  // Sky: warm at the top in spring/summer/autumn, cool blue in winter, with
  // the light source as a soft radial glow. The gradient runs to y 400 so the
  // taller sky still blends instead of banding at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, S.skyTop);
  sky.addColorStop(0.55, S.skyMid);
  sky.addColorStop(1, S.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Winter's warm light is a lantern glow at the left of the calendar panel,
  // so it stays visible instead of hiding behind the panel.
  const sunX = state.season === 3 ? 980 : 150;
  const sunY = state.season === 3 ? 80 : 70;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 230);
  glow.addColorStop(0, S.lightCore);
  glow.addColorStop(0.35, S.light);
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = S.lightCore;
  ellipse(ctx, sunX, sunY, 32, 32);
  // Distant hills + a treeline, painterly flat shapes. The horizon sits just
  // above the beds (which start at y 240), so the garden fills the frame.
  ctx.fillStyle = S.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 182);
  ctx.quadraticCurveTo(320, 138, 640, 176);
  ctx.quadraticCurveTo(960, 210, 1280, 158);
  ctx.lineTo(1280, 208);
  ctx.lineTo(0, 208);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = S.hill;
  ctx.beginPath();
  ctx.moveTo(0, 206);
  ctx.quadraticCurveTo(420, 176, 820, 204);
  ctx.quadraticCurveTo(1080, 220, 1280, 196);
  ctx.lineTo(1280, 228);
  ctx.lineTo(0, 228);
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
  // drooping branches and the bee house stay visible: Bess lives here. It is
  // taller and fuller than a sapling — a trunk from the beds up into the sky
  // and seven drooping branches, so it reads as a tree, not a bamboo clump.
  const x = 1006;
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x, 238);
  ctx.quadraticCurveTo(x - 22, 150, x - 8, 56);
  ctx.stroke();
  ctx.strokeStyle = state.season === 3 ? '#7d9a6a' : '#4a8f3a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i += 1) {
    const bx = x - 20 - i * 10;
    ctx.beginPath();
    ctx.moveTo(bx + 10, 60 + i * 5);
    ctx.quadraticCurveTo(bx - 8, 120 + i * 8, bx + 2, 190 + i * 6);
    ctx.stroke();
  }
  // The bee house: a skep hive with straw bands and an entrance hole, hanging
  // from a branch — a hive, not a minus sign.
  const hx = x - 40;
  const hy = 118;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(hx, hy, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a1d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - 15, hy - 6);
  ctx.lineTo(hx + 15, hy - 6);
  ctx.moveTo(hx - 16, hy + 4);
  ctx.lineTo(hx + 16, hy + 4);
  ctx.stroke();
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath();
  ctx.arc(hx, hy + 11, 3, 0, Math.PI * 2);
  ctx.fill();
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
      ctx.moveTo(r.x + 30, r.y + 18);
      ctx.lineTo(r.x + 52, r.y + 40);
      ctx.lineTo(r.x + 44, r.y + 64);
      ctx.moveTo(r.x + 150, r.y + 14);
      ctx.lineTo(r.x + 168, r.y + 44);
      ctx.stroke();
    }
    if (bed.fertility >= 70 && !bed.crop) {
      ctx.fillStyle = '#5da24a';
      for (const sx of [r.x + 24, r.x + 200]) {
        ellipse(ctx, sx, r.y + r.h - 12, 6, 4);
      }
    }
    // Plants: three per bed, staggered, so a bed reads as a little crop row.
    // Scale 1.6, so a mature plant fills the tall bed instead of rattling
    // in it: stage 4 tops out near y + 31, clear of the READY label above.
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const spots = [
        { x: r.cx - 62, y: r.y + r.h - 12 },
        { x: r.cx, y: r.y + r.h - 8 },
        { x: r.cx + 62, y: r.y + r.h - 12 },
      ];
      for (const sp of spots) drawPlant(ctx, crop, bed.stage, sp.x, sp.y, 1.6, state.time);
      if (bed.stage >= 4) {
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff3c4';
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 4;
        ctx.strokeText('READY', r.cx, r.y + 22);
        ctx.fillText('READY', r.cx, r.y + 22);
      }
      if (bed.wilt) {
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff5a3c';
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 4;
        ctx.strokeText('⚠ WILT', r.cx, r.y + 24);
        ctx.fillText('⚠ WILT', r.cx, r.y + 24);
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
    // Bed label (v2): the crop's short name + five stage dots across the
    // top of the bed, and a moisture bar along its bottom edge. The name
    // is 11px bold on purpose: at 12px the longest names ("Goldpumpkin",
    // "Rainlettuce") would touch the centred READY text, so 11px keeps a
    // clear gap. The name sits left and the dots right, both clear of the
    // centred READY text (which spans the middle, y+9..y+22) and of the
    // plant tops (stage 4 tops out near y+26). The label is drawn after
    // the cloche so it stays crisp through the glass. Empty beds get no
    // name or dots — only the moisture bar, since damp soil is a property
    // of the bed, not the crop.
    if (bed.crop) {
      const crop = cropById(bed.crop);
      const label = crop.name.split(' ')[0];
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff3c4';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 3;
      ctx.strokeText(label, r.x + 8, r.y + 14);
      ctx.fillText(label, r.x + 8, r.y + 14);
      // Dots are 5 px when filled so the row still reads as five separate
      // marks at thumbnail size; 10 px pitch keeps them from touching.
      for (let d = 0; d < 5; d += 1) {
        const dx = r.x + r.w - 10 - (4 - d) * 10;
        const filled = d < bed.stage + 1;
        ctx.fillStyle = filled ? '#ffd23d' : 'rgba(0,0,0,0.30)';
        ctx.beginPath();
        ctx.arc(dx, r.y + 10, filled ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    // Moisture bar: a thin line at the bed's bottom edge, below the soil
    // line, so it never covers a plant base. Blue when damp, orange when
    // the bed is drying out.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 8, r.y + r.h - 6, r.w - 16, 4, 2);
    ctx.fill();
    ctx.fillStyle = bed.moisture < 25 ? '#ff8a5c' : '#5ab3ff';
    roundRect(ctx, r.x + 8, r.y + r.h - 6, (r.w - 16) * (bed.moisture / 100), 4, 2);
    ctx.fill();
    // Selected bed: a warm outline + the fertility mini-bar. Moisture is
    // already shown by every bed's own bottom bar (v2), so the selected
    // bed no longer needs a second moisture bar.
    if (i === state.selectedBed) {
      ctx.strokeStyle = '#ffd23d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      roundRect(ctx, r.x + 84, r.y + r.h - 14, 70, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#7cc46a';
      roundRect(ctx, r.x + 84, r.y + r.h - 14, 70 * (bed.fertility / 100), 8, 4);
      ctx.fill();
    }
  }
  // Companion links: golden shimmer between friendly neighbours, drawn high
  // in the bed so it clears the plant tops.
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
      ctx.moveTo(a.cx + 40, a.cy - 30);
      ctx.lineTo(b.cx - 40, b.cy - 30);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
}

function drawGardener(ctx, state) {
  // The gardener is drawn 1.6x: at 720 the old ~48 px figure was a speck,
  // and the watering can — a required prop — vanished at thumbnail size.
  // Everything is drawn in a scaled frame around the gardener's feet, so the
  // hat, apron, boots and can all grow together; the droplet arc is drawn
  // afterwards in absolute space, from the scaled spout to the bed.
  const g = state.gardener;
  const s = 1.6;
  const x = g.x;
  const y = g.y;
  const canX = 16 * g.face;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ellipse(ctx, 0, 2, 26, 7);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-7, -26, 14, 26);
  ctx.fillStyle = '#4a8f3a';
  roundRect(ctx, -11, -24, 22, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -30, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -36, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.arc(0, -38, 8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(-12, -4, 8, 6);
  ctx.fillRect(4, -4, 8, 6);
  // The watering can, always in hand: the required prop, unmistakable.
  ctx.fillStyle = '#5ab3e8';
  roundRect(ctx, canX - 9, -22, 20, 13, 4);
  ctx.fill();
  ctx.strokeStyle = '#2f7ab0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canX + 9, -18);
  ctx.lineTo(canX + 20, -26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canX - 9, -18, 5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  if (g.watering || state.tool === 'water') {
    // Droplet arc from the spout toward the selected bed. The drops are
    // drawn a touch larger than before so the watering reads at a glance.
    const bed = bedRect(state.selectedBed);
    const spoutX = x + (canX + 20) * s;
    const spoutY = y - 26 * s;
    const tx = bed.cx;
    const ty = bed.cy;
    for (let i = 0; i < 8; i += 1) {
      const t = i / 8;
      const px = spoutX + (tx - spoutX) * t;
      const py = spoutY + (ty - spoutY) * t - Math.sin(t * Math.PI) * 26;
      ctx.fillStyle = i % 2 ? '#7cc9ff' : '#bfe6ff';
      ctx.beginPath();
      ctx.arc(px, py, 4 - t, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBee(ctx, state) {
  // Bess, the giant bumblebee: the oversized friendly silhouette in every
  // shot. Drawn 1.3x at 720 so she stays the biggest thing in the sky.
  const bee = state.bee;
  const bob = Math.sin(state.time * 3) * 4;
  const s = 1.3;
  const x = bee.x;
  const y = bee.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ellipse(ctx, 0, 34, 34, 8);
  const flap = Math.sin(state.time * 22) * 0.5;
  ctx.fillStyle = 'rgba(220, 235, 255, 0.85)';
  ctx.save();
  ctx.translate(-6, -18);
  ctx.rotate(-0.5 - flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(8, -20);
  ctx.rotate(0.4 + flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffcf3d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-16, -20, 9, 40);
  ctx.fillRect(2, -21, 9, 42);
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(30, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(33, -7, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(34, -7, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, -12);
  ctx.quadraticCurveTo(34, -24, 40, -20);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(40, -20, 3, 0, Math.PI * 2);
  ctx.fill();
  // Pollen trail while she visits a row.
  if (bee.pollen > 0) {
    ctx.fillStyle = 'rgba(255, 210, 61, 0.9)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-20 - i * 9, 16 + Math.sin(state.time * 4 + i) * 4, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  // A cream pill behind the name so it reads over soil and sky alike.
  ctx.fillStyle = 'rgba(255, 250, 238, 0.92)';
  ctx.beginPath();
  ctx.roundRect(-24, 28, 48, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillText('BESS', 0, 41);
  ctx.restore();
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
      const ry = ((i * 53 + state.time * 420) % 720);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 16);
      ctx.stroke();
    }
  } else if (state.weather === 'frost' || state.season === 3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 22; i += 1) {
      const sx = ((i * 113 + state.time * 18) % 1300) - 10;
      const sy = ((i * 71 + state.time * 34) % 720);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.weather === 'heat') {
    ctx.fillStyle = 'rgba(255, 200, 90, 0.10)';
    ctx.fillRect(0, 0, 1280, 720);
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
