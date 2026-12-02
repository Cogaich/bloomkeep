// Willowlight Garden — procedural botanical drawing. Every plant is drawn from
// its crop's colours and fruit shape, in five stages that differ in size, colour
// and silhouette: seed mound, sprout, young stem, blooming, and a mature plant
// with fruit and a soft glow. No image assets anywhere — the art is code.

/** Draw one plant at (x, y) = soil line, growing upward, at scale `s`.
 * The sway is a function of time and x only, so a frozen screenshot frame
 * is stable while live play still feels alive. */
export function drawPlant(ctx, crop, stage, x, y, s, time) {
  const sway = Math.sin(time * 1.4 + x * 0.05) * 1.5 * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (stage === 0) {
    // Seed: a dark mound with a wooden marker.
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.ellipse(0, -2 * s, 9 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-6 * s, -3 * s);
    ctx.lineTo(-6 * s, -13 * s);
    ctx.stroke();
    ctx.fillStyle = '#e8d9a8';
    ctx.fillRect(-9 * s, -16 * s, 7 * s, 5 * s);
    ctx.restore();
    return;
  }
  const h = [0, 12, 22, 30, 38][stage] * s;
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = (stage >= 3 ? 3.4 : 2.4) * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.6, -h * 0.55, sway, -h);
  ctx.stroke();
  // Leaves: two at sprout, four from young on.
  const leaves = stage === 1 ? 2 : 4;
  for (let i = 0; i < leaves; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const ly = -h * (0.35 + 0.22 * Math.floor(i / 2));
    const lx = side * 7 * s;
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 8 * s, 3.6 * s, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 0.8 * s;
    ctx.stroke();
  }
  if (stage >= 3) {
    // Bloom: a flower head at the stem tip.
    const bx = sway;
    const by = -h - 3 * s;
    ctx.fillStyle = crop.bloom;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2 + time * 0.2;
      ctx.beginPath();
      ctx.ellipse(bx + Math.cos(a) * 5 * s, by + Math.sin(a) * 5 * s, 4.4 * s, 4.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(bx, by, 3.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 4) {
    // Mature: fruit by shape, plus a warm glow that says READY.
    const glow = ctx.createRadialGradient(0, -h * 0.6, 2, 0, -h * 0.6, 26 * s);
    glow.addColorStop(0, 'rgba(255, 210, 61, 0.55)');
    glow.addColorStop(1, 'rgba(255, 210, 61, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -h * 0.6, 26 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.bloom;
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1 * s;
    const fy = -h * 0.55;
    if (crop.shape === 'round') {
      for (const off of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.arc(off * s, fy + (off === 0 ? -4 : 2) * s, 6.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (crop.shape === 'long') {
      for (const off of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.ellipse(off * s, fy, 4 * s, 9 * s, off * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (crop.shape === 'cluster') {
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc((-9 + (i % 3) * 9) * s, fy + (Math.floor(i / 3) * 8 - 4) * s, 3.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Head: one big artichoke / lettuce head.
      ctx.beginPath();
      ctx.arc(0, fy, 11 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(-3 * s, fy - 4 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A tiny sprout icon for inventory rows (stage 2 plant, small). */
export function drawCropIcon(ctx, crop, x, y, s) {
  drawPlant(ctx, crop, 2, x, y, s, 0);
}
