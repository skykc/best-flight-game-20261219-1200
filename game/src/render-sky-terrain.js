// Sky and terrain renderer: sunset archipelago in layered 2.5D —
// volcano with smoke, terraced sawah, patchwork fields, a coast and river,
// the grass strip ahead, the guidance ring and the weather-front wall.

import { INK, clamp, label, seededRandom } from './render-common.js';

export function horizonY(state) {
  return state.scene === 'approach' ? 300 : 330 - state.flight.pitchDeg * 4;
}

export function drawSky(ctx, state) {
  const horizon = horizonY(state);
  const grad = ctx.createLinearGradient(0, 0, 0, horizon + 90);
  if (state.scene === 'approach') {
    grad.addColorStop(0, '#2c3e63');
    grad.addColorStop(0.45, '#7a5a7d');
    grad.addColorStop(0.78, '#e08a52');
    grad.addColorStop(1, '#ffc98a');
  } else {
    grad.addColorStop(0, '#232c52');
    grad.addColorStop(0.42, '#6d4a72');
    grad.addColorStop(0.75, '#d97b4e');
    grad.addColorStop(1, '#ffd29a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, horizon + 90);

  // Low sun with a halo, slightly right of the route.
  const sunX = 872;
  const sunY = horizon - 118;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,224,160,0.95)');
  halo.addColorStop(0.25, 'rgba(255,180,100,0.45)');
  halo.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe3ae';
  ctx.fill();

  drawCloudBands(ctx, state, horizon);
  drawDistantIslands(ctx, state, horizon);
}

function drawCloudBands(ctx, state, horizon) {
  const rand = seededRandom(7411);
  ctx.save();
  for (let i = 0; i < 26; i += 1) {
    const drift = (state.timeSec * (4 + (i % 5)) + rand() * 1400) % 1500;
    const x = drift - 120;
    const y = 42 + rand() * (horizon - 150);
    const w = 90 + rand() * 220;
    const warm = y > horizon - 170;
    ctx.fillStyle = warm ? 'rgba(255,190,140,0.34)' : 'rgba(220,210,235,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 11 + rand() * 13, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.24, y - 8, w / 3.4, 10 + rand() * 10, 0, 0, Math.PI * 2);
    ctx.ellipse(x - w * 0.26, y + 3, w / 3.8, 9 + rand() * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDistantIslands(ctx, state, horizon) {
  ctx.save();
  ctx.fillStyle = 'rgba(74,64,105,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  const peaks = [0, 120, 210, 330, 430, 560, 690, 820, 960, 1090, 1280];
  const heights = [26, 58, 34, 72, 44, 62, 38, 54, 30, 48, 24];
  peaks.forEach((x, i) => ctx.lineTo(x, horizon - heights[i]));
  ctx.lineTo(1280, horizon);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,130,0.16)';
  ctx.fillRect(0, horizon - 3, 1280, 3);
  ctx.restore();
}

export function drawVolcano(ctx, state) {
  const horizon = horizonY(state);
  const baseX = state.scene === 'approach' ? 452 : 522;
  const baseY = horizon + 26;
  const peakY = horizon - (state.scene === 'approach' ? 150 : 196);
  ctx.save();
  // Cone with ash gullies.
  const cone = ctx.createLinearGradient(baseX - 230, baseY, baseX + 230, peakY);
  cone.addColorStop(0, '#4a3d55');
  cone.addColorStop(0.55, '#6b4a52');
  cone.addColorStop(1, '#8a5a54');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(baseX - 250, baseY);
  ctx.quadraticCurveTo(baseX - 90, peakY + 66, baseX - 34, peakY + 12);
  ctx.lineTo(baseX + 38, peakY + 10);
  ctx.quadraticCurveTo(baseX + 110, peakY + 78, baseX + 262, baseY);
  ctx.closePath();
  ctx.fill();
  // Sunlit eastern flank.
  ctx.fillStyle = 'rgba(255,176,110,0.28)';
  ctx.beginPath();
  ctx.moveTo(baseX + 6, peakY + 12);
  ctx.quadraticCurveTo(baseX + 110, peakY + 78, baseX + 262, baseY);
  ctx.lineTo(baseX + 70, baseY);
  ctx.quadraticCurveTo(baseX + 40, peakY + 90, baseX + 6, peakY + 12);
  ctx.fill();
  // Gullies.
  ctx.strokeStyle = 'rgba(40,30,48,0.5)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(baseX + i * 11, peakY + 18);
    ctx.quadraticCurveTo(baseX + i * 34, peakY + 96, baseX + i * 58, baseY - 6);
    ctx.stroke();
  }
  // Crater glow and smoke plume drifting with the wind.
  ctx.beginPath();
  ctx.ellipse(baseX + 2, peakY + 12, 38, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3a2c3c';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(baseX + 2, peakY + 12, 17, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,120,60,0.85)';
  ctx.fill();
  for (let i = 0; i < 9; i += 1) {
    const t = (state.timeSec * 0.14 + i / 9) % 1;
    const x = baseX + 8 + t * 190 + Math.sin(t * 9) * 12;
    const y = peakY - 8 - t * 96;
    const r = 13 + t * 40;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(235,220,225,${0.34 * (1 - t)})`;
    ctx.fill();
  }
  label(ctx, 'GUNUNG API · 2.910 m', baseX, baseY + 22, {
    color: 'rgba(255,233,196,0.85)', size: 13, weight: 800, align: 'center', shadow: true,
  });
  ctx.restore();
}

export function drawGround(ctx, state) {
  const horizon = horizonY(state);
  const grad = ctx.createLinearGradient(0, horizon, 0, 720);
  grad.addColorStop(0, '#7d8f4e');
  grad.addColorStop(0.35, '#5d7a3d');
  grad.addColorStop(1, '#33492a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizon, 1280, 720 - horizon);

  drawTerracedSawah(ctx, state, horizon);
  drawPatchworkFields(ctx, state, horizon);
  drawRiverAndCoast(ctx, state, horizon);
  drawVillageLights(ctx, state, horizon);
}

function drawTerracedSawah(ctx, state, horizon) {
  // Curved terrace bands on the left hillside, flooded steps catching sun.
  ctx.save();
  const bands = 11;
  for (let i = 0; i < bands; i += 1) {
    const t = i / bands;
    const y = horizon + 16 + t * t * 300;
    const h = 12 + t * 30;
    const x0 = -40 - t * 60;
    const x1 = 470 - t * 130;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.bezierCurveTo(x0 + 150, y - 16 - t * 10, x1 - 160, y + 12, x1, y - 4);
    ctx.lineTo(x1, y + h);
    ctx.bezierCurveTo(x1 - 170, y + h + 12, x0 + 140, y + h - 12, x0, y + h);
    ctx.closePath();
    const flooded = i % 3 === 0;
    ctx.fillStyle = flooded
      ? `rgba(255,${196 - i * 4},130,0.78)`
      : i % 2 ? '#6f9448' : '#84a854';
    ctx.fill();
    ctx.strokeStyle = 'rgba(46,70,34,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  label(ctx, 'SAWAH TERASERING', 416, horizon + 152, {
    color: 'rgba(255,246,220,0.9)', size: 13, weight: 800, shadow: true,
  });
  ctx.restore();
}

function drawPatchworkFields(ctx, state, horizon) {
  // Perspective field grid scrolling under the aircraft.
  ctx.save();
  const vanishX = 700;
  const scroll = (state.flight.distanceFlownNm * 900 + state.timeSec * state.flight.groundSpeedKt * 0.55) % 1;
  const fieldColors = ['#7fa653', '#97b85c', '#c2a95e', '#5e8a44', '#a8c46a', '#8a9a4e'];
  const rand = seededRandom(90210);
  const cellSeed = [];
  for (let i = 0; i < 90; i += 1) cellSeed.push(rand());
  for (let row = 0; row < 9; row += 1) {
    const t0 = (row + scroll) / 9;
    const t1 = (row + 1 + scroll) / 9;
    const y0 = horizon + Math.pow(t0, 1.7) * (720 - horizon);
    const y1 = horizon + Math.pow(t1, 1.7) * (720 - horizon);
    const spread0 = 90 + t0 * 1500;
    const spread1 = 90 + t1 * 1500;
    for (let col = -4; col < 5; col += 1) {
      const pick = cellSeed[(row * 9 + col + 40) % cellSeed.length];
      ctx.fillStyle = fieldColors[Math.floor(pick * fieldColors.length)];
      ctx.globalAlpha = 0.5 + t0 * 0.5;
      ctx.beginPath();
      ctx.moveTo(vanishX + col * spread0 * 0.22, y0);
      ctx.lineTo(vanishX + (col + 1) * spread0 * 0.22, y0);
      ctx.lineTo(vanishX + (col + 1) * spread1 * 0.22, y1);
      ctx.lineTo(vanishX + col * spread1 * 0.22, y1);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(40,62,30,0.4)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRiverAndCoast(ctx, state, horizon) {
  ctx.save();
  // River bending from the volcano foot to the coast on the right.
  ctx.beginPath();
  ctx.moveTo(430, horizon + 8);
  ctx.bezierCurveTo(620, horizon + 60, 560, horizon + 150, 760, horizon + 205);
  ctx.bezierCurveTo(920, horizon + 250, 1010, horizon + 300, 1090, 720);
  ctx.lineTo(1240, 720);
  ctx.bezierCurveTo(1140, horizon + 280, 980, horizon + 215, 800, horizon + 165);
  ctx.bezierCurveTo(640, horizon + 120, 700, horizon + 55, 520, horizon + 4);
  ctx.closePath();
  const riverGrad = ctx.createLinearGradient(430, horizon, 1200, 720);
  riverGrad.addColorStop(0, '#7fb6c9');
  riverGrad.addColorStop(0.5, '#4f93ad');
  riverGrad.addColorStop(1, '#2e6d8c');
  ctx.fillStyle = riverGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Sun glitter on the water.
  const rand = seededRandom(5150);
  ctx.fillStyle = 'rgba(255,226,170,0.75)';
  for (let i = 0; i < 46; i += 1) {
    const t = rand();
    const x = 560 + t * 620 + (rand() - 0.5) * 90;
    const y = horizon + 34 + t * (680 - horizon);
    ctx.fillRect(x, y, 8 + rand() * 22, 2.2);
  }
  label(ctx, 'PESISIR & SUNGAI', 798, horizon + 96, {
    color: 'rgba(235,250,255,0.92)', size: 13, weight: 800, align: 'center', shadow: true,
  });
  ctx.restore();
}

function drawVillageLights(ctx, state, horizon) {
  const rand = seededRandom(31337);
  ctx.save();
  for (let i = 0; i < 70; i += 1) {
    const x = 60 + rand() * 1160;
    const y = horizon + 40 + Math.pow(rand(), 1.6) * (660 - horizon);
    const warm = 0.45 + 0.55 * Math.abs(Math.sin(state.timeSec * 1.4 + i));
    ctx.fillStyle = `rgba(255,${190 + Math.floor(rand() * 40)},110,${0.5 * warm})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + rand() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function stripGeometry(state) {
  const horizon = horizonY(state);
  if (state.scene === 'approach') {
    return { nearX: 648, nearY: 552, farX: 664, farY: horizon + 62, nearHalf: 148, farHalf: 24 };
  }
  return { nearX: 812, nearY: 548, farX: 750, farY: horizon + 56, nearHalf: 66, farHalf: 13 };
}

export function drawGrassStrip(ctx, state) {
  const g = stripGeometry(state);
  ctx.save();
  // Mown grass strip in perspective with threshold bars and edge cones.
  ctx.beginPath();
  ctx.moveTo(g.farX - g.farHalf, g.farY);
  ctx.lineTo(g.farX + g.farHalf, g.farY);
  ctx.lineTo(g.nearX + g.nearHalf, g.nearY);
  ctx.lineTo(g.nearX - g.nearHalf, g.nearY);
  ctx.closePath();
  const stripGrad = ctx.createLinearGradient(0, g.farY, 0, g.nearY);
  stripGrad.addColorStop(0, '#9dbb63');
  stripGrad.addColorStop(1, '#6f9a48');
  ctx.fillStyle = stripGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,220,0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Centreline dashes converging to the threshold.
  ctx.fillStyle = 'rgba(255,250,235,0.92)';
  for (let i = 0; i < 7; i += 1) {
    const t0 = i / 7;
    const t1 = t0 + 0.07;
    const y0 = g.farY + Math.pow(t0, 1.5) * (g.nearY - g.farY);
    const y1 = g.farY + Math.pow(t1, 1.5) * (g.nearY - g.farY);
    const x0 = g.farX + (g.nearX - g.farX) * t0;
    const x1 = g.farX + (g.nearX - g.farX) * t1;
    const w0 = 2 + t0 * 9;
    const w1 = 2 + t1 * 9;
    ctx.beginPath();
    ctx.moveTo(x0 - w0 / 2, y0);
    ctx.lineTo(x0 + w0 / 2, y0);
    ctx.lineTo(x1 + w1 / 2, y1);
    ctx.lineTo(x1 - w1 / 2, y1);
    ctx.closePath();
    ctx.fill();
  }
  // Threshold piano keys.
  for (let i = -2; i <= 2; i += 1) {
    const x = g.nearX + i * (g.nearHalf / 2.6);
    ctx.fillRect(x - g.nearHalf / 9, g.nearY - 26, g.nearHalf / 4.6, 24);
  }
  // Orange edge cones / markers.
  for (let i = 0; i <= 6; i += 1) {
    const t = i / 6;
    const y = g.farY + Math.pow(t, 1.5) * (g.nearY - g.farY);
    const cx = g.farX + (g.nearX - g.farX) * t;
    const half = g.farHalf + (g.nearHalf - g.farHalf) * t;
    const s = 3 + t * 9;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * (half + 8), y - s);
      ctx.lineTo(cx + side * (half + 8) - s * 0.6, y);
      ctx.lineTo(cx + side * (half + 8) + s * 0.6, y);
      ctx.closePath();
      ctx.fillStyle = '#ff8a3d';
      ctx.fill();
    }
  }
  // PAPI lights left of threshold: two white, two red = on glidepath.
  const papiX = g.nearX - g.nearHalf - 58;
  const papiY = g.nearY - 34;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(papiX + i * 17, papiY, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < 2 ? '#ffffff' : '#ff4040';
    ctx.shadowColor = i < 2 ? '#ffffff' : '#ff4040';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  label(ctx, 'PAPI 2+2', papiX + 24, papiY + 24, {
    color: INK.cream, size: 12, weight: 800, align: 'center', shadow: true,
  });
  // Windsock right of threshold, streaming with the crosswind.
  const sockX = g.nearX + g.nearHalf + 52;
  const sockY = g.nearY - 78;
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sockX, g.nearY - 6);
  ctx.lineTo(sockX, sockY);
  ctx.stroke();
  const flap = Math.sin(state.timeSec * 7) * 5;
  ctx.beginPath();
  ctx.moveTo(sockX, sockY);
  ctx.lineTo(sockX + 58, sockY + 8 + flap);
  ctx.lineTo(sockX + 58, sockY + 22 + flap);
  ctx.lineTo(sockX, sockY + 15);
  ctx.closePath();
  ctx.fillStyle = '#ff8a3d';
  ctx.fill();
  ctx.fillStyle = '#fff3df';
  ctx.fillRect(sockX + 18, sockY + 3 + flap * 0.4, 11, 15);
  ctx.fillRect(sockX + 40, sockY + 6 + flap * 0.7, 10, 14);
  label(ctx, `STRIP RUMPUT ${state.sortie.stripM} m`, g.nearX, g.nearY + 24, {
    color: INK.cream, size: 14, weight: 800, align: 'center', shadow: true,
  });
  ctx.restore();
}

export function drawGuidanceRing(ctx, state) {
  const horizon = horizonY(state);
  const cx = state.scene === 'approach' ? 655 : 700;
  const cy = state.scene === 'approach' ? horizon - 52 : horizon - 66;
  const r = state.scene === 'approach' ? 68 : 80;
  const altError = state.flight.altitudeFt - state.ringAltitudeFt;
  const onGate = Math.abs(altError) < 220;
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.5);
  glow.addColorStop(0, onGate ? 'rgba(141,255,154,0.20)' : 'rgba(127,231,255,0.16)');
  glow.addColorStop(1, 'rgba(127,231,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  ctx.lineWidth = 11;
  ctx.strokeStyle = onGate ? '#8dff9a' : '#7fe7ff';
  ctx.shadowColor = onGate ? '#8dff9a' : '#7fe7ff';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 9, 0, Math.PI * 2);
  ctx.stroke();
  // Rotating gate ticks.
  ctx.strokeStyle = INK.amber;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = state.timeSec * 0.5 + (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8));
    ctx.lineTo(cx + Math.cos(a) * (r + 24), cy + Math.sin(a) * (r + 24));
    ctx.stroke();
  }
  // Flight-path marker diamond in the gate centre.
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17);
  ctx.lineTo(cx + 17, cy);
  ctx.lineTo(cx, cy + 17);
  ctx.lineTo(cx - 17, cy);
  ctx.closePath();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, `RING ${state.ringsPassed + (state.ringsPassed < state.ringsTotal ? 1 : 0)}/${state.ringsTotal}`, cx - r - 14, cy - 8, {
    color: '#ffffff', size: 17, weight: 800, align: 'right', shadow: true,
  });
  label(ctx, `gerbang ${state.ringAltitudeFt.toLocaleString('en-US')} ft`, cx - r - 14, cy + 14, {
    color: onGate ? INK.green : INK.cyan, size: 13, weight: 800, align: 'right', shadow: true,
  });
  label(ctx, `kamu ${altError >= 0 ? '+' : '−'}${Math.abs(Math.round(altError))} ft`, cx - r - 14, cy + 34, {
    color: onGate ? INK.green : INK.cyan, size: 13, weight: 800, align: 'right', shadow: true,
  });
  ctx.restore();
}

export function drawWeatherFrontWall(ctx, state) {
  const horizon = horizonY(state);
  const front = state.front;
  ctx.save();
  // Towering front wall on the right of the route.
  const wallX = state.scene === 'approach' ? 900 : 918;
  const rand = seededRandom(60606);
  for (let i = 0; i < 34; i += 1) {
    const x = wallX + rand() * 330;
    const y = 66 + rand() * (horizon - 90);
    const r = 42 + rand() * 86;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 ? 'rgba(52,64,96,0.52)' : 'rgba(84,96,132,0.5)';
    ctx.fill();
  }
  ctx.fillStyle = front.wallColor;
  ctx.beginPath();
  ctx.moveTo(wallX, horizon + 40);
  ctx.bezierCurveTo(wallX + 40, 180, wallX + 190, 96, 1280, 120);
  ctx.lineTo(1280, horizon + 40);
  ctx.closePath();
  ctx.fill();
  // Rain curtain streaks.
  if (front.rainRate > 0.2) {
    ctx.strokeStyle = 'rgba(190,220,255,0.4)';
    ctx.lineWidth = 2;
    const streakRand = seededRandom(777);
    for (let i = 0; i < 90; i += 1) {
      const x = wallX + 24 + streakRand() * 330;
      const y = 150 + streakRand() * (horizon - 120);
      const len = 26 + streakRand() * 44;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.32, y + len);
      ctx.stroke();
    }
  }
  // Lightning flicker inside the wall.
  const flash = Math.sin(state.timeSec * 2.7) > 0.965;
  if (flash) {
    ctx.fillStyle = 'rgba(240,245,255,0.35)';
    ctx.fillRect(wallX, 60, 1280 - wallX, horizon);
  }
  label(ctx, front.name, 1096, 100, {
    color: '#ffffff', size: 17, weight: 800, align: 'center', shadow: true,
  });
  label(ctx, `vis ${front.visibilityKm} km · angin ${front.headwindKt} kt`, 1096, 122, {
    color: INK.cyan, size: 14, weight: 800, align: 'center', shadow: true,
  });
  ctx.restore();
}

export function drawDowndraughtArrows(ctx, state) {
  if (state.scene !== 'approach') return;
  ctx.save();
  for (let i = 0; i < 5; i += 1) {
    const x = 470 + i * 88;
    const bob = ((state.timeSec * 46 + i * 37) % 74);
    const y = 252 + bob;
    ctx.strokeStyle = 'rgba(255,93,93,0.9)';
    ctx.fillStyle = 'rgba(255,93,93,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 34);
    ctx.lineTo(x + 11, y + 34);
    ctx.lineTo(x, y + 54);
    ctx.closePath();
    ctx.fill();
  }
  label(ctx, `DOWNDRAUGHT ${state.front.downdraughtFpm} fpm`, 646, 188, {
    color: INK.red, size: 16, weight: 800, align: 'center', shadow: true,
  });
  ctx.restore();
}

export function drawTerrainScene(ctx, state) {
  drawSky(ctx, state);
  drawVolcano(ctx, state);
  drawGround(ctx, state);
  drawWeatherFrontWall(ctx, state);
  drawGrassStrip(ctx, state);
  drawGuidanceRing(ctx, state);
  drawDowndraughtArrows(ctx, state);
  // Gentle vignette so HUD panels sit on a calmer edge.
  const vignette = ctx.createRadialGradient(640, 340, 420, 640, 360, 860);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(8,8,20,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 720);
  void clamp;
}
