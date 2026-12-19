// Instrument panel renderer: seven lit gauges (airspeed, attitude,
// altimeter, turn coordinator, compass, vertical speed, fuel) plus
// throttle quadrant and speed / altitude / heading tapes.

import { INK, clamp, label, panel, headingLabel, fmtInt, roundedRect } from './render-common.js';

const GAUGE_R = 47;

export function drawInstrumentPanel(ctx, state) {
  const y = 556;
  panel(ctx, 300, y, 680, 132, { radius: 16, fill: 'rgba(18,20,34,0.94)' });
  // Seven lit gauges fill the panel; throttle/flap/gear readouts live
  // on the quadrant, checklist and status panels beside it.
  const gauges = [
    (cx, cy) => drawAirspeedGauge(ctx, state, cx, cy),
    (cx, cy) => drawAttitudeGauge(ctx, state, cx, cy),
    (cx, cy) => drawAltimeterGauge(ctx, state, cx, cy),
    (cx, cy) => drawTurnGauge(ctx, state, cx, cy),
    (cx, cy) => drawCompassGauge(ctx, state, cx, cy),
    (cx, cy) => drawVerticalSpeedGauge(ctx, state, cx, cy),
    (cx, cy) => drawFuelGauge(ctx, state, cx, cy),
  ];
  gauges.forEach((draw, i) => {
    const cx = 356 + i * 94;
    const cy = y + 68;
    drawGaugeBezel(ctx, cx, cy);
    draw(cx, cy);
  });
  drawThrottleQuadrant(ctx, state, 928, y + 30);
}

function drawGaugeBezel(ctx, cx, cy) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, GAUGE_R + 5, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2f47';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,120,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, GAUGE_R, 0, Math.PI * 2);
  const face = ctx.createRadialGradient(cx - 14, cy - 18, 8, cx, cy, GAUGE_R);
  face.addColorStop(0, '#232a44');
  face.addColorStop(1, '#101426');
  ctx.fillStyle = face;
  ctx.fill();
  // Screws.
  ctx.fillStyle = '#8b93ad';
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (GAUGE_R + 1), cy + Math.sin(a) * (GAUGE_R + 1), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function gaugeTicks(ctx, cx, cy, count, startDeg, sweepDeg, options = {}) {
  ctx.save();
  for (let i = 0; i <= count; i += 1) {
    const a = ((startDeg + (sweepDeg * i) / count) * Math.PI) / 180;
    const major = i % (options.majorEvery ?? 2) === 0;
    const r0 = GAUGE_R - (major ? 13 : 8);
    ctx.strokeStyle = options.color ?? 'rgba(255,233,196,0.85)';
    ctx.lineWidth = major ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * (GAUGE_R - 3), cy + Math.sin(a) * (GAUGE_R - 3));
    ctx.stroke();
    if (options.labels && major) {
      const text = options.labels(i);
      if (text !== null && text !== undefined) {
        label(ctx, String(text), cx + Math.cos(a) * (GAUGE_R - 24), cy + Math.sin(a) * (GAUGE_R - 24) + 4, {
          color: INK.cream, size: 11, weight: 800, align: 'center',
        });
      }
    }
  }
  ctx.restore();
}

function gaugeNeedle(ctx, cx, cy, angleDeg, options = {}) {
  const a = (angleDeg * Math.PI) / 180;
  ctx.save();
  ctx.strokeStyle = options.color ?? INK.amber;
  ctx.lineWidth = options.width ?? 4;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(a) * 12, cy - Math.sin(a) * 12);
  ctx.lineTo(cx + Math.cos(a) * (GAUGE_R - 10), cy + Math.sin(a) * (GAUGE_R - 10));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#e8dfca';
  ctx.fill();
  ctx.restore();
}

function gaugeCaption(ctx, cx, cy, title, value, valueColor = INK.cream) {
  label(ctx, title, cx, cy - GAUGE_R - 9, {
    color: INK.muted, size: 11, weight: 800, align: 'center',
  });
  label(ctx, value, cx, cy + GAUGE_R + 17, {
    color: valueColor, size: 14, weight: 800, align: 'center',
  });
}

export function drawAirspeedGauge(ctx, state, cx, cy) {
  const speed = state.flight.airspeedKt;
  const stall = state.stats.stallKnots;
  // Coloured arcs: red below stall, green cruise, yellow fast.
  const arcFor = (fromKt, toKt, color) => {
    ctx.beginPath();
    ctx.arc(cx, cy, GAUGE_R - 7, ((135 + (fromKt / 180) * 270) * Math.PI) / 180,
      ((135 + (toKt / 180) * 270) * Math.PI) / 180);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
  };
  arcFor(0, stall, '#ff5d5d');
  arcFor(stall, 128, '#8dff9a');
  arcFor(128, 160, '#ffd24d');
  arcFor(160, 180, '#ff5d5d');
  gaugeTicks(ctx, cx, cy, 18, 135, 270, { labels: (i) => (i % 4 === 0 ? i * 10 : null), majorEvery: 2 });
  gaugeNeedle(ctx, cx, cy, 135 + (clamp(speed, 0, 180) / 180) * 270);
  gaugeCaption(ctx, cx, cy, 'AIRSPEED', `${Math.round(speed)} kt`, speed < stall + 8 ? INK.red : INK.cream);
}

export function drawAttitudeGauge(ctx, state, cx, cy) {
  const pitch = state.flight.pitchDeg;
  const roll = state.flight.rollDeg;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, GAUGE_R - 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate((-roll * Math.PI) / 180);
  const pitchPx = pitch * 2.1;
  ctx.fillStyle = '#4d86b8';
  ctx.fillRect(-GAUGE_R, -GAUGE_R, GAUGE_R * 2, GAUGE_R + pitchPx);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(-GAUGE_R, pitchPx, GAUGE_R * 2, GAUGE_R);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-GAUGE_R, pitchPx - 1.5, GAUGE_R * 2, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  for (const step of [-20, -10, 10, 20]) {
    const y = pitchPx - step * 2.1;
    const w = step % 20 === 0 ? 30 : 18;
    ctx.beginPath();
    ctx.moveTo(-w / 2, y);
    ctx.lineTo(w / 2, y);
    ctx.stroke();
  }
  ctx.restore();
  // Fixed aircraft symbol.
  ctx.save();
  ctx.strokeStyle = INK.amber;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy);
  ctx.lineTo(cx - 10, cy);
  ctx.lineTo(cx - 10, cy + 7);
  ctx.moveTo(cx + 30, cy);
  ctx.lineTo(cx + 10, cy);
  ctx.lineTo(cx + 10, cy + 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = INK.amber;
  ctx.fill();
  // Roll pointer.
  const a = ((-90 - roll) * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(a) * (GAUGE_R - 4), cy + Math.sin(a) * (GAUGE_R - 4));
  ctx.lineTo(cx + Math.cos(a + 0.14) * (GAUGE_R - 15), cy + Math.sin(a + 0.14) * (GAUGE_R - 15));
  ctx.lineTo(cx + Math.cos(a - 0.14) * (GAUGE_R - 15), cy + Math.sin(a - 0.14) * (GAUGE_R - 15));
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
  gaugeCaption(ctx, cx, cy, 'ATTITUDE', `${pitch >= 0 ? '+' : ''}${pitch.toFixed(0)}° / ${roll >= 0 ? 'R' : 'L'}${Math.abs(Math.round(roll))}°`);
}

export function drawAltimeterGauge(ctx, state, cx, cy) {
  const alt = state.flight.altitudeFt;
  gaugeTicks(ctx, cx, cy, 10, -90, 360, { labels: (i) => i % 10, majorEvery: 1 });
  const hundreds = (alt % 1000) / 1000;
  gaugeNeedle(ctx, cx, cy, -90 + hundreds * 360, { width: 4.5 });
  const thousands = (alt % 10000) / 10000;
  gaugeNeedle(ctx, cx, cy, -90 + thousands * 360, { width: 7, color: INK.cyan });
  label(ctx, 'x100 ft', cx, cy + 24, { color: INK.faint, size: 10, weight: 700, align: 'center' });
  gaugeCaption(ctx, cx, cy, 'ALTIMETER', `${fmtInt(alt)} ft`);
}

export function drawTurnGauge(ctx, state, cx, cy) {
  const roll = state.flight.rollDeg;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,233,196,0.7)';
  ctx.lineWidth = 2;
  for (const deg of [-30, -15, 0, 15, 30]) {
    const a = ((-90 + deg) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (GAUGE_R - 14), cy + Math.sin(a) * (GAUGE_R - 14));
    ctx.lineTo(cx + Math.cos(a) * (GAUGE_R - 4), cy + Math.sin(a) * (GAUGE_R - 4));
    ctx.stroke();
  }
  // Mini aircraft banked with the real roll.
  ctx.translate(cx, cy - 4);
  ctx.rotate((roll * Math.PI) / 180);
  ctx.fillStyle = INK.cream;
  ctx.beginPath();
  ctx.moveTo(-32, 6);
  ctx.lineTo(-6, -2);
  ctx.lineTo(-3, -14);
  ctx.lineTo(3, -14);
  ctx.lineTo(6, -2);
  ctx.lineTo(32, 6);
  ctx.lineTo(32, 12);
  ctx.lineTo(5, 7);
  ctx.lineTo(3, 16);
  ctx.lineTo(-3, 16);
  ctx.lineTo(-5, 7);
  ctx.lineTo(-32, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Slip ball.
  const ballX = cx + clamp(roll * 0.55, -26, 26);
  ctx.save();
  roundedRect(ctx, cx - 34, cy + 26, 68, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,196,0.5)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ballX, cy + 32.5, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = Math.abs(roll) < 18 ? INK.green : INK.amber;
  ctx.fill();
  ctx.restore();
  gaugeCaption(ctx, cx, cy, 'TURN', roll === 0 ? 'LURUS' : `${roll > 0 ? 'KANAN' : 'KIRI'} ${Math.abs(Math.round(roll))}°`);
}

export function drawCompassGauge(ctx, state, cx, cy) {
  const heading = state.flight.headingDeg;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-heading * Math.PI) / 180);
  const points = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'];
  points.forEach((text, i) => {
    const a = (i * 30 * Math.PI) / 180;
    label(ctx, text, Math.sin(a) * (GAUGE_R - 17), -Math.cos(a) * (GAUGE_R - 17) + 5, {
      color: text === 'N' ? INK.red : INK.cream, size: 13, weight: 800, align: 'center',
    });
    ctx.strokeStyle = 'rgba(255,233,196,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (GAUGE_R - 8), -Math.cos(a) * (GAUGE_R - 8));
    ctx.lineTo(Math.sin(a) * (GAUGE_R - 2), -Math.cos(a) * (GAUGE_R - 2));
    ctx.stroke();
  });
  ctx.restore();
  // Lubber line and mini plane.
  ctx.save();
  ctx.fillStyle = INK.amber;
  ctx.beginPath();
  ctx.moveTo(cx, cy - GAUGE_R + 1);
  ctx.lineTo(cx - 7, cy - GAUGE_R + 15);
  ctx.lineTo(cx + 7, cy - GAUGE_R + 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK.cream;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17);
  ctx.lineTo(cx + 5, cy + 4);
  ctx.lineTo(cx + 17, cy + 12);
  ctx.lineTo(cx + 17, cy + 17);
  ctx.lineTo(cx + 4, cy + 13);
  ctx.lineTo(cx + 3, cy + 20);
  ctx.lineTo(cx - 3, cy + 20);
  ctx.lineTo(cx - 4, cy + 13);
  ctx.lineTo(cx - 17, cy + 17);
  ctx.lineTo(cx - 17, cy + 12);
  ctx.lineTo(cx - 5, cy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  gaugeCaption(ctx, cx, cy, 'COMPASS', headingLabel(heading));
}

export function drawVerticalSpeedGauge(ctx, state, cx, cy) {
  const vs = state.flight.verticalSpeedFpm;
  gaugeTicks(ctx, cx, cy, 8, 135, 270, {
    labels: (i) => ['-2', '', '-1', '', '0', '', '+1', '', '+2'][i] ?? null, majorEvery: 2,
  });
  const fraction = clamp((vs + 2000) / 4000, 0, 1);
  gaugeNeedle(ctx, cx, cy, 135 + fraction * 270, {
    color: vs < -700 ? INK.red : vs < -250 ? INK.amber : INK.green,
  });
  label(ctx, 'x1000 fpm', cx, cy + 24, { color: INK.faint, size: 10, weight: 700, align: 'center' });
  gaugeCaption(ctx, cx, cy, 'VERT SPEED', `${vs >= 0 ? '+' : '−'}${fmtInt(Math.abs(vs))} fpm`,
    vs < -700 ? INK.red : INK.cream);
}

export function drawFuelGauge(ctx, state, cx, cy) {
  const fuel = state.flight.fuelGal;
  const capacity = state.stats.fuelGallons;
  const fraction = clamp(fuel / capacity, 0, 1);
  // Red reserve arc under 6 gallons (bingo reserve).
  ctx.beginPath();
  ctx.arc(cx, cy, GAUGE_R - 7, (135 * Math.PI) / 180,
    ((135 + (6 / capacity) * 270) * Math.PI) / 180);
  ctx.strokeStyle = '#ff5d5d';
  ctx.lineWidth = 7;
  ctx.stroke();
  gaugeTicks(ctx, cx, cy, 8, 135, 270, {
    labels: (i) => (i === 0 ? 'E' : i === 4 ? '1/2' : i === 8 ? 'F' : null), majorEvery: 2,
  });
  gaugeNeedle(ctx, cx, cy, 135 + fraction * 270, {
    color: fuel < 9 ? INK.red : fuel < 15 ? INK.amber : INK.green,
  });
  label(ctx, `cap ${capacity} gal`, cx, cy + 24, { color: INK.faint, size: 10, weight: 700, align: 'center' });
  gaugeCaption(ctx, cx, cy, 'FUEL', `${fuel.toFixed(1)} gal`, fuel < 9 ? INK.red : INK.cream);
}

export function drawThrottleQuadrant(ctx, state, x, y) {
  const h = 78;
  ctx.save();
  roundedRect(ctx, x, y, 34, h, 8);
  ctx.fillStyle = '#232a44';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,120,0.55)';
  ctx.stroke();
  const fillH = h * state.flight.throttle;
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#8dff9a');
  grad.addColorStop(0.7, '#ffb454');
  grad.addColorStop(1, '#ff5d5d');
  ctx.fillStyle = grad;
  roundedRect(ctx, x + 4, y + h - fillH, 26, fillH, 6);
  ctx.fill();
  const leverY = y + h - fillH;
  ctx.fillStyle = '#fff6e3';
  roundedRect(ctx, x - 5, leverY - 7, 44, 14, 7);
  ctx.fill();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, 'THR', x + 17, y + h + 17, { color: INK.muted, size: 11, weight: 800, align: 'center' });
  ctx.restore();
}

export function drawSpeedTape(ctx, state, x, y) {
  const speed = state.flight.airspeedKt;
  panel(ctx, x, y, 76, 196, { radius: 12, fill: 'rgba(13,17,30,0.82)' });
  label(ctx, 'SPEED', x + 38, y + 20, { color: INK.muted, size: 11, weight: 800, align: 'center' });
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 4, y + 26, 68, 140);
  ctx.clip();
  for (let kt = Math.floor((speed - 45) / 10) * 10; kt <= speed + 45; kt += 10) {
    const ty = y + 96 - (kt - speed) * 1.55;
    const major = kt % 20 === 0;
    ctx.strokeStyle = kt < state.stats.stallKnots ? INK.red : 'rgba(255,233,196,0.8)';
    ctx.lineWidth = major ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 46, ty);
    ctx.lineTo(x + (major ? 70 : 60), ty);
    ctx.stroke();
    if (major) label(ctx, String(kt), x + 40, ty + 4, { color: INK.cream, size: 12, weight: 800, align: 'right' });
  }
  ctx.restore();
  ctx.fillStyle = INK.amber;
  ctx.beginPath();
  ctx.moveTo(x + 72, y + 96);
  ctx.lineTo(x + 58, y + 87);
  ctx.lineTo(x + 58, y + 105);
  ctx.closePath();
  ctx.fill();
  label(ctx, `${Math.round(speed)} kt`, x + 38, y + 188, {
    color: INK.amber, size: 17, weight: 800, align: 'center',
  });
}

export function drawAltitudeTape(ctx, state, x, y) {
  const alt = state.flight.altitudeFt;
  panel(ctx, x, y, 88, 196, { radius: 12, fill: 'rgba(13,17,30,0.82)' });
  label(ctx, 'ALTITUDE', x + 44, y + 20, { color: INK.muted, size: 11, weight: 800, align: 'center' });
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 4, y + 26, 80, 140);
  ctx.clip();
  for (let ft = Math.floor((alt - 900) / 200) * 200; ft <= alt + 900; ft += 200) {
    const ty = y + 96 - (ft - alt) * 0.078;
    const major = ft % 1000 === 0;
    ctx.strokeStyle = 'rgba(127,231,255,0.85)';
    ctx.lineWidth = major ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 8, ty);
    ctx.lineTo(x + (major ? 30 : 20), ty);
    ctx.stroke();
    if (major) label(ctx, fmtInt(ft), x + 84, ty + 4, { color: INK.cream, size: 12, weight: 800, align: 'right' });
  }
  ctx.restore();
  ctx.fillStyle = INK.cyan;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 96);
  ctx.lineTo(x + 18, y + 87);
  ctx.lineTo(x + 18, y + 105);
  ctx.closePath();
  ctx.fill();
  label(ctx, `${fmtInt(alt)} ft`, x + 44, y + 188, {
    color: INK.cyan, size: 16, weight: 800, align: 'center',
  });
}

export function drawHeadingTape(ctx, state, cx, y) {
  const heading = state.flight.headingDeg;
  panel(ctx, cx - 170, y, 340, 46, { radius: 12, fill: 'rgba(13,17,30,0.85)' });
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - 162, y + 4, 324, 38);
  ctx.clip();
  for (let deg = Math.floor((heading - 70) / 10) * 10; deg <= heading + 70; deg += 10) {
    const wrapped = ((deg % 360) + 360) % 360;
    const tx = cx + (deg - heading) * 2.25;
    const major = wrapped % 30 === 0;
    ctx.strokeStyle = 'rgba(255,233,196,0.85)';
    ctx.lineWidth = major ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(tx, y + 30);
    ctx.lineTo(tx, y + (major ? 16 : 22));
    ctx.stroke();
    if (major) {
      const names = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
      label(ctx, names[wrapped] ?? String(wrapped / 10).padStart(2, '0'), tx, y + 14, {
        color: wrapped === 0 ? INK.red : INK.cream, size: 13, weight: 800, align: 'center',
      });
    }
  }
  ctx.restore();
  ctx.fillStyle = INK.amber;
  ctx.beginPath();
  ctx.moveTo(cx, y + 34);
  ctx.lineTo(cx - 8, y + 44);
  ctx.lineTo(cx + 8, y + 44);
  ctx.closePath();
  ctx.fill();
  label(ctx, headingLabel(heading), cx + 196, y + 30, {
    color: INK.amber, size: 19, weight: 800, align: 'left', shadow: true,
  });
}
