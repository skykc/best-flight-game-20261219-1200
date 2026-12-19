// Aircraft renderer: the big chase-view mail plane in the cover frame,
// plus side-profile drawings for the garage codex cards.

import { INK, label } from './render-common.js';

export function drawChaseAircraft(ctx, state) {
  const flight = state.flight;
  const plane = state.plane;
  const cx = 640 + flight.rollDeg * 1.6;
  const cy = state.scene === 'approach' ? 462 : 448 - flight.pitchDeg * 3;
  const scale = state.scene === 'approach' ? 1.08 : 1.14;
  const bank = (flight.rollDeg * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank * 0.55);
  ctx.scale(scale, scale);

  // Soft shadow far below on the fields.
  ctx.save();
  ctx.rotate(-bank * 0.55);
  ctx.beginPath();
  ctx.ellipse(26, 196, 210, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,34,18,0.34)';
  ctx.fill();
  ctx.restore();

  drawWing(ctx, plane, -1, state);
  drawWing(ctx, plane, 1, state);
  drawFuselage(ctx, plane, state);
  drawTail(ctx, plane, state);
  drawPropellerArc(ctx, state);
  drawMailSacks(ctx, state);
  drawNavLights(ctx, state);

  ctx.restore();

  label(ctx, `${plane.name} · ${plane.registration}`, cx + 118, cy + 96 * scale, {
    color: INK.cream, size: 14, weight: 800, align: 'left', shadow: true,
  });
}

function drawWing(ctx, plane, side, state) {
  ctx.save();
  ctx.scale(side, 1);
  const flapDroop = state.flight.flaps * 7;
  const grad = ctx.createLinearGradient(0, -30, 330, 40);
  grad.addColorStop(0, plane.paint.wing);
  grad.addColorStop(0.7, plane.paint.body);
  grad.addColorStop(1, plane.paint.accent);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.lineTo(318, 26 + flapDroop);
  ctx.quadraticCurveTo(338, 30 + flapDroop, 334, 46 + flapDroop);
  ctx.lineTo(300, 62 + flapDroop);
  ctx.lineTo(30, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Rib lines and aileron hinge.
  ctx.strokeStyle = 'rgba(90,64,44,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 6; i += 1) {
    const x = 60 + i * 42;
    ctx.beginPath();
    ctx.moveTo(x, -8 + i * 6);
    ctx.lineTo(x - 8, 40 + i * 3 + flapDroop * 0.6);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,40,30,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 22 + flapDroop * 0.5);
  ctx.lineTo(308, 52 + flapDroop);
  ctx.stroke();
  // Roundel-style mail emblem on each wing.
  ctx.beginPath();
  ctx.arc(238, 26 + flapDroop * 0.6, 24, 0, Math.PI * 2);
  ctx.fillStyle = plane.paint.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(238, 26 + flapDroop * 0.6, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#fff6e3';
  ctx.fill();
  label(ctx, 'POS', 238, 31 + flapDroop * 0.6, {
    color: plane.paint.accent, size: 12, weight: 800, align: 'center',
  });
  // Wing strut down to the fuselage.
  ctx.strokeStyle = 'rgba(70,52,40,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(168, 34 + flapDroop * 0.5);
  ctx.lineTo(38, 86);
  ctx.stroke();
  ctx.restore();
}

function drawFuselage(ctx, plane, state) {
  ctx.save();
  const grad = ctx.createLinearGradient(-58, 0, 58, 0);
  grad.addColorStop(0, plane.paint.accent);
  grad.addColorStop(0.24, plane.paint.body);
  grad.addColorStop(0.55, '#fff8ea');
  grad.addColorStop(0.8, plane.paint.body);
  grad.addColorStop(1, plane.paint.accent);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.bezierCurveTo(44, -104, 58, -52, 56, 6);
  ctx.bezierCurveTo(54, 66, 38, 112, 0, 128);
  ctx.bezierCurveTo(-38, 112, -54, 66, -56, 6);
  ctx.bezierCurveTo(-58, -52, -44, -104, 0, -118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.6)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Cheatline stripe.
  ctx.fillStyle = plane.paint.accent;
  ctx.beginPath();
  ctx.moveTo(-55, 26);
  ctx.quadraticCurveTo(0, 44, 55, 26);
  ctx.lineTo(53, 48);
  ctx.quadraticCurveTo(0, 66, -53, 48);
  ctx.closePath();
  ctx.fill();
  // Cockpit canopy with sunset reflection and pilot silhouette.
  const canopy = ctx.createLinearGradient(-34, -96, 34, -30);
  canopy.addColorStop(0, '#bfe9ff');
  canopy.addColorStop(0.5, '#4d7fa8');
  canopy.addColorStop(1, '#22364f');
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(-34, -34);
  ctx.bezierCurveTo(-36, -82, -18, -104, 0, -106);
  ctx.bezierCurveTo(18, -104, 36, -82, 34, -34);
  ctx.quadraticCurveTo(0, -22, -34, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,30,40,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -62, 13, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(24,20,28,0.88)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -38, 19, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -92);
  ctx.quadraticCurveTo(-8, -102, 10, -98);
  ctx.stroke();
  // Cabin windows behind the cockpit.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(side * (40 - i * 3), -8 + i * 26, 8.5, 11, side * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#2c4a66';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,227,0.8)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  // Exhaust streaks and panel rivets.
  ctx.fillStyle = 'rgba(50,40,36,0.35)';
  ctx.beginPath();
  ctx.ellipse(-30, 84, 7, 30, 0.12, 0, Math.PI * 2);
  ctx.ellipse(30, 84, 7, 30, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,64,44,0.55)';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.arc(-46 + i * 11.5, 96, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Landing gear: down and locked on approach, tucked in cruise.
  if (state.flight.gearDown) {
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#3c3630';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(side * 34, 92);
      ctx.lineTo(side * 58, 142);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(side * 62, 152, 17, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#22201e';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(side * 62, 152, 8, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#cfc6b4';
      ctx.fill();
    }
    label(ctx, 'GEAR ▼ TERKUNCI', 0, 190, {
      color: INK.green, size: 13, weight: 800, align: 'center', shadow: true,
    });
  }
  ctx.restore();
}

function drawTail(ctx, plane, state) {
  ctx.save();
  // Horizontal stabiliser.
  const grad = ctx.createLinearGradient(-150, 0, 150, 0);
  grad.addColorStop(0, plane.paint.accent);
  grad.addColorStop(0.5, plane.paint.wing);
  grad.addColorStop(1, plane.paint.accent);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-148, 108);
  ctx.lineTo(-34, 88);
  ctx.lineTo(34, 88);
  ctx.lineTo(148, 108);
  ctx.lineTo(138, 128);
  ctx.lineTo(-138, 128);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.55)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Vertical fin rising toward the camera with the season emblem.
  ctx.beginPath();
  ctx.moveTo(-13, 128);
  ctx.lineTo(-9, 52);
  ctx.quadraticCurveTo(0, 38, 10, 52);
  ctx.lineTo(15, 128);
  ctx.closePath();
  ctx.fillStyle = plane.paint.tail;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1, 84, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#fff6e3';
  ctx.fill();
  label(ctx, 'S', 1, 90, { color: plane.paint.tail, size: 15, weight: 800, align: 'center' });
  // Rudder deflection hints the crosswind correction.
  const rudder = state.flight.rollDeg * 0.5;
  ctx.strokeStyle = 'rgba(255,246,227,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1, 126);
  ctx.lineTo(1 + rudder, 146);
  ctx.stroke();
  ctx.restore();
}

function drawPropellerArc(ctx, state) {
  ctx.save();
  ctx.translate(0, -122);
  const blur = state.flight.throttle;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(240,240,245,${0.1 + blur * 0.16})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.25 + blur * 0.4})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  const angle = state.timeSec * (14 + blur * 40);
  ctx.strokeStyle = 'rgba(46,36,30,0.85)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const a = angle + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 82, Math.sin(a) * 14);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = state.plane.paint.accent;
  ctx.fill();
  ctx.restore();
}

function drawMailSacks(ctx, state) {
  // Canvas sacks strapped in the open rear hatch: the cargo is visible.
  ctx.save();
  const sacks = Math.min(6, state.sortie.mailSacks);
  for (let i = 0; i < sacks; i += 1) {
    const x = -38 + (i % 3) * 38;
    const y = 58 + Math.floor(i / 3) * 30;
    ctx.beginPath();
    ctx.ellipse(x, y, 17, 14, (i % 2 ? 0.16 : -0.14), 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#cbb489' : '#bfa678';
    ctx.fill();
    ctx.strokeStyle = 'rgba(96,72,44,0.8)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150,60,40,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 8);
    ctx.lineTo(x + 13, y + 9);
    ctx.moveTo(x + 13, y - 8);
    ctx.lineTo(x - 13, y + 9);
    ctx.stroke();
  }
  label(ctx, `${state.sortie.mailSacks} KARUNG POS`, 0, 132, {
    color: '#3a2a18', size: 11, weight: 800, align: 'center',
  });
  ctx.restore();
}

function drawNavLights(ctx, state) {
  const blink = Math.sin(state.timeSec * 6) > 0.25;
  ctx.save();
  const lights = [
    { x: -332, y: 44, color: '#ff4040' },
    { x: 332, y: 44, color: '#40ff70' },
    { x: 0, y: 150, color: '#ffffff' },
  ];
  for (const light of lights) {
    ctx.beginPath();
    ctx.arc(light.x, light.y, blink ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = light.color;
    ctx.shadowColor = light.color;
    ctx.shadowBlur = blink ? 20 : 6;
    ctx.fill();
  }
  ctx.restore();
}

export function drawSideProfileAircraft(ctx, plane, x, y, width, options = {}) {
  const h = width * 0.34;
  ctx.save();
  ctx.translate(x, y);
  // Fuselage.
  const grad = ctx.createLinearGradient(0, -h * 0.4, 0, h * 0.45);
  grad.addColorStop(0, '#fff8ea');
  grad.addColorStop(0.55, plane.paint.body);
  grad.addColorStop(1, plane.paint.accent);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-width * 0.5, h * 0.08);
  ctx.quadraticCurveTo(-width * 0.46, -h * 0.3, -width * 0.18, -h * 0.34);
  ctx.lineTo(width * 0.2, -h * 0.3);
  ctx.quadraticCurveTo(width * 0.48, -h * 0.16, width * 0.5, h * 0.02);
  ctx.quadraticCurveTo(width * 0.46, h * 0.3, width * 0.18, h * 0.36);
  ctx.lineTo(-width * 0.24, h * 0.34);
  ctx.quadraticCurveTo(-width * 0.48, h * 0.3, -width * 0.5, h * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // High wing.
  ctx.fillStyle = plane.paint.wing;
  ctx.beginPath();
  ctx.moveTo(-width * 0.06, -h * 0.34);
  ctx.lineTo(width * 0.3, -h * 0.62);
  ctx.lineTo(width * 0.38, -h * 0.56);
  ctx.lineTo(width * 0.1, -h * 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tail fin and stabiliser.
  ctx.fillStyle = plane.paint.tail;
  ctx.beginPath();
  ctx.moveTo(-width * 0.5, h * 0.02);
  ctx.lineTo(-width * 0.44, -h * 0.58);
  ctx.lineTo(-width * 0.34, -h * 0.56);
  ctx.lineTo(-width * 0.34, h * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-width * 0.52, h * 0.16);
  ctx.lineTo(-width * 0.34, h * 0.1);
  ctx.lineTo(-width * 0.34, h * 0.24);
  ctx.lineTo(-width * 0.5, h * 0.28);
  ctx.closePath();
  ctx.fill();
  // Canopy and windows.
  ctx.fillStyle = '#33506e';
  ctx.beginPath();
  ctx.ellipse(width * 0.16, -h * 0.2, width * 0.09, h * 0.17, -0.12, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(width * (0.0 - i * 0.11), -h * 0.12, h * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  // Propeller and spinner.
  ctx.strokeStyle = 'rgba(46,36,30,0.9)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(width * 0.52, -h * 0.52);
  ctx.lineTo(width * 0.52, h * 0.52);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width * 0.5, 0, h * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = plane.paint.accent;
  ctx.fill();
  // Gear and wheels (floats for the amphibian).
  ctx.strokeStyle = '#3c3630';
  ctx.lineWidth = 4;
  if (plane.id === 'camar') {
    ctx.fillStyle = plane.paint.accent;
    ctx.beginPath();
    ctx.ellipse(width * 0.02, h * 0.58, width * 0.34, h * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-width * 0.12, h * 0.34);
    ctx.lineTo(-width * 0.06, h * 0.52);
    ctx.moveTo(width * 0.18, h * 0.34);
    ctx.lineTo(width * 0.14, h * 0.52);
    ctx.stroke();
  } else {
    for (const gx of [-0.18, 0.22]) {
      ctx.beginPath();
      ctx.moveTo(width * gx, h * 0.34);
      ctx.lineTo(width * (gx + 0.03), h * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(width * (gx + 0.04), h * 0.68, h * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#22201e';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(width * (gx + 0.04), h * 0.68, h * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#cfc6b4';
      ctx.fill();
    }
  }
  if (options.registration) {
    label(ctx, plane.registration, -width * 0.34, h * 0.24, {
      color: plane.paint.accent, size: Math.max(11, width * 0.055), weight: 800,
    });
  }
  ctx.restore();
}
