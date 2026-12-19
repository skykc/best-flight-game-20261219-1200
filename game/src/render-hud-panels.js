// HUD panels: title bar, the priced DECISION panel, mission checklist,
// airframe status, radio line and the printed scale footer on every frame.

import {
  INK, clamp, label, panel, meterBar, chip, keyCap, fmtClock, fmtInt,
  statusColor, pulse, drawWrapped, roundedRect,
} from './render-common.js';
import { decisionForScene, clockLabel } from './decision-engine.js';
import { careerSummary, healthSummary } from './mission-state.js';
import { DAMAGE_SURFACES } from './data-career.js';
import { seasonTotals } from './data-sorties.js';

export const GAME_TITLE = 'SENJA RUNWAY — kurir pos udara Nusantara: 12 sortie, 4 pesawat, 24 refit, 3 front cuaca';

export function drawTitleBar(ctx, state) {
  panel(ctx, 14, 12, 1252, 58, { radius: 14 });
  label(ctx, 'SENJA RUNWAY', 30, 42, { color: INK.amber, size: 27, weight: 800 });
  label(ctx, 'kurir pos udara Nusantara · bahan bakar vs badai', 30, 62, {
    color: INK.muted, size: 13, weight: 700,
  });
  const totals = seasonTotals();
  const chips = [
    `12 SORTIE`,
    `4 PESAWAT`,
    `24 REFIT · ${state.ownedRefits.length} pasang`,
    `3 FRONT`,
    `POS ${state.mailDelivered}/${totals.mailSacks}`,
  ];
  let x = 380;
  for (const text of chips) {
    x += chip(ctx, text, x, 28, { size: 13, height: 28 }) + 8;
  }
  const { rank } = careerSummary(state);
  label(ctx, rank.title.toUpperCase(), 1250, 40, {
    color: INK.cyan, size: 14, weight: 800, align: 'right',
  });
  label(ctx, `sortie ${state.sortieIndex + 1}/12 · ${state.sortie.name}`, 1250, 60, {
    color: INK.muted, size: 12, weight: 700, align: 'right',
  });
}

export function drawCompactDecisionPanel(ctx, state, x, y, w) {
  const decision = decisionForScene(state);
  const h = 92;
  panel(ctx, x, y, w, h, { radius: 14, edge: 'rgba(255,93,93,0.75)', edgeWidth: 2.2 });
  label(ctx, decision.title, x + 14, y + 24, { color: '#ffffff', size: 14, weight: 800 });
  label(ctx, `poin ${fmtInt(state.seasonPoints)} · refit ${state.ownedRefits.length}/24`, x + w - 14, y + 24, {
    color: INK.cyan, size: 12.5, weight: 800, align: 'right',
  });
  const optionW = (w - 30) / 2;
  decision.options.forEach((option, i) => {
    const ox = x + 10 + i * (optionW + 10);
    const oy = y + 34;
    const chosen = state.decisionMade === option.id;
    const toneColor = { green: INK.green, amber: INK.amber, red: INK.red, cyan: INK.cyan }[option.tone];
    roundedRect(ctx, ox, oy, optionW, 50, 10);
    ctx.fillStyle = chosen ? 'rgba(255,180,84,0.24)' : 'rgba(255,255,255,0.055)';
    ctx.fill();
    ctx.strokeStyle = chosen ? INK.amber : toneColor;
    ctx.lineWidth = chosen ? 2.6 : 1.7;
    ctx.stroke();
    keyCap(ctx, option.key, ox + 8, oy + 8, { hot: chosen });
    label(ctx, option.title, ox + 44, oy + 24, { color: '#ffffff', size: 14, weight: 800 });
    label(ctx, option.lines[0], ox + 10, oy + 42, { color: INK.cream, size: 11.5, weight: 600 });
  });
  return { decision, height: h };
}

export function drawDecisionPanel(ctx, state, x = 14, y = 138, w = 372) {
  const decision = decisionForScene(state);
  const optionH = 118;
  const h = 64 + decision.options.length * (optionH + 10) + 8;
  panel(ctx, x, y, w, h, { radius: 14, edge: 'rgba(255,93,93,0.75)', edgeWidth: 2.2 });
  label(ctx, decision.title, x + 14, y + 26, { color: '#ffffff', size: 15, weight: 800 });
  if (decision.clockSeconds > 0) {
    const urgent = decision.clockSeconds < 420;
    const blink = urgent && pulse(state.timeSec, 0.8) > 0.45;
    roundedRect(ctx, x + w - 118, y + 8, 104, 34, 9);
    ctx.fillStyle = blink ? INK.redDeep : 'rgba(198,40,40,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#ffb3b3';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    label(ctx, `⏱ ${clockLabel(decision)}`, x + w - 66, y + 31, {
      color: '#ffffff', size: 16, weight: 800, align: 'center',
    });
  }
  label(ctx, `bingo ${decision.bingoGal.toFixed(1)} gal · fuel ${state.flight.fuelGal.toFixed(1)} gal · jendela ${Math.round(state.mailWindowMin)} mnt`,
    x + 14, y + 50, { color: INK.cyan, size: 13, weight: 800 });

  decision.options.forEach((option, i) => {
    const oy = y + 64 + i * (optionH + 10);
    const chosen = state.decisionMade === option.id;
    const toneColor = { green: INK.green, amber: INK.amber, red: INK.red, cyan: INK.cyan }[option.tone];
    roundedRect(ctx, x + 10, oy, w - 20, optionH, 11);
    ctx.fillStyle = chosen ? 'rgba(255,180,84,0.24)' : 'rgba(255,255,255,0.055)';
    ctx.fill();
    ctx.strokeStyle = chosen ? INK.amber : toneColor;
    ctx.lineWidth = chosen ? 2.6 : 1.7;
    ctx.stroke();
    keyCap(ctx, option.key, x + 20, oy + 10, { hot: chosen });
    label(ctx, option.title, x + 58, oy + 27, { color: '#ffffff', size: 17, weight: 800 });
    label(ctx, option.subtitle, x + w - 22, oy + 27, {
      color: INK.muted, size: option.subtitle.length > 18 ? 10.5 : 12, weight: 700, align: 'right',
    });
    option.lines.forEach((line, li) => {
      label(ctx, `· ${line}`, x + 22, oy + 48 + li * 16, {
        color: INK.cream, size: 12.5, weight: 600,
      });
    });
    label(ctx, option.verdict, x + 22, oy + optionH - 6, {
      color: toneColor, size: 13, weight: 800,
    });
  });
  return { decision, height: h };
}

export function drawMissionPanel(ctx, state, x = 906, y = 196, w = 360) {
  const sortie = state.sortie;
  panel(ctx, x, y, w, 262, { radius: 14, title: `MISI S${String(state.sortieIndex + 1).padStart(2, '0')} · ${sortie.name.toUpperCase()}` });
  label(ctx, `${sortie.from} → ${sortie.to}`, x + 14, y + 54, {
    color: '#ffffff', size: 14, weight: 800,
  });
  label(ctx, `${sortie.distanceNm} nm · hdg ${String(sortie.headingDeg).padStart(3, '0')}° · strip ${sortie.stripM} m · elev ${fmtInt(sortie.elevationFt)} ft`,
    x + 14, y + 74, { color: INK.muted, size: 12.5, weight: 700 });
  label(ctx, `sisa ${state.flight.distanceToGoNm.toFixed(1)} nm · GS ${Math.round(state.flight.groundSpeedKt)} kt · ETA ${Math.round((state.flight.distanceToGoNm / Math.max(40, state.flight.groundSpeedKt)) * 60)} mnt · divert ${sortie.divertNm} nm`,
    x + 14, y + 93, { color: INK.cyan, size: 12.5, weight: 800 });
  meterBar(ctx, x + 14, y + 104, w - 28, 11, 1 - state.flight.distanceToGoNm / sortie.distanceNm, {
    from: '#7fe7ff', to: '#8dff9a',
  });
  label(ctx, 'CHECKLIST MISI', x + 14, y + 136, { color: INK.amber, size: 13, weight: 800 });
  state.checklist.forEach((item, i) => {
    const iy = y + 156 + i * 18;
    ctx.save();
    roundedRect(ctx, x + 14, iy - 12, 15, 15, 4);
    ctx.fillStyle = item.done ? INK.green : 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.strokeStyle = item.done ? INK.green : INK.faint;
    ctx.stroke();
    if (item.done) {
      ctx.strokeStyle = '#12300f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + 17, iy - 4.5);
      ctx.lineTo(x + 20.5, iy - 0.5);
      ctx.lineTo(x + 27, iy - 10);
      ctx.stroke();
    }
    ctx.restore();
    label(ctx, item.label, x + 38, iy, {
      color: item.done ? INK.muted : INK.cream, size: 13, weight: item.done ? 600 : 800,
    });
  });
}

export function drawStatusPanel(ctx, state, x = 906, y = 406, w = 360) {
  const health = healthSummary(state);
  panel(ctx, x, y, w, 102, { radius: 14 });
  const rows = [
    { name: 'AIRFRAME', value: health.airframe, text: `${Math.round(health.airframe * 100)}%` },
    { name: 'ENGINE', value: health.engine, text: `${Math.round(health.engine * 100)}%` },
    { name: 'FUEL', value: health.fuel, text: `${state.flight.fuelGal.toFixed(1)}/${state.stats.fuelGallons} gal` },
  ];
  rows.forEach((row, i) => {
    const ry = y + 12 + i * 24;
    label(ctx, row.name, x + 14, ry + 11, { color: INK.muted, size: 12, weight: 800 });
    meterBar(ctx, x + 104, ry, 150, 12, row.value, {
      solid: statusColor(row.value), tickAt: row.name === 'FUEL' ? 6 / state.stats.fuelGallons : undefined,
    });
    label(ctx, row.text, x + w - 14, ry + 11, {
      color: statusColor(row.value), size: 13, weight: 800, align: 'right',
    });
  });
  // Per-surface damage pips.
  let dx = x + 14;
  for (const surface of DAMAGE_SURFACES) {
    const dmg = state.damage[surface.id] ?? 0;
    label(ctx, surface.name.split(' ')[0].toUpperCase(), dx, y + 97, {
      color: INK.faint, size: 10, weight: 800,
    });
    ctx.save();
    ctx.beginPath();
    ctx.arc(dx + 12, y + 84, 6, 0, Math.PI * 2);
    ctx.fillStyle = dmg < 0.12 ? INK.green : dmg < 0.3 ? INK.amber : INK.red;
    ctx.fill();
    ctx.restore();
    dx += 56;
  }
}

export function drawRadioBar(ctx, state, x = 906, y = 514, w = 360) {
  panel(ctx, x, y, w, 44, { radius: 10, fill: 'rgba(13,17,30,0.9)' });
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 18, y + 15, 6, 0, Math.PI * 2);
  ctx.fillStyle = pulse(state.timeSec, 1.1) > 0.4 ? INK.green : '#2e7d46';
  ctx.shadowColor = INK.green;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.restore();
  label(ctx, `RADIO ${state.radioFrom}:`, x + 32, y + 20, {
    color: INK.green, size: 12.5, weight: 800,
  });
  drawWrapped(ctx, `“${state.radioLine}”`, x + 32, y + 37, w - 44, {
    size: 12.5, weight: 600, color: INK.cream, lineHeight: 15,
  });
}

export function drawStoryStrip(ctx, state) {
  panel(ctx, 398, 78, 484, 34, { radius: 10, fill: 'rgba(13,17,30,0.78)' });
  label(ctx, `✉ ${state.sortie.story}`, 640, 100, {
    color: INK.cream, size: 13.5, weight: 700, align: 'center',
  });
}

export function drawScaleFooter(ctx, state) {
  const y = 692;
  ctx.save();
  ctx.fillStyle = 'rgba(10,13,24,0.94)';
  ctx.fillRect(0, y, 1280, 28);
  ctx.strokeStyle = 'rgba(255,196,120,0.5)';
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(1280, y);
  ctx.stroke();
  const totals = seasonTotals();
  const text = `SENJA RUNWAY · 12 sortie · 4 pesawat · 24 refit (${state.ownedRefits.length} pasang) · 3 front cuaca · pos ${state.mailDelivered}/${totals.mailSacks} · ring ${state.ringsPassed}/${state.ringsTotal} · skor ${fmtInt(state.score)} · WASD terbang · 1/2 keputusan · F flap · G gear · Tab garasi · L ledger`;
  label(ctx, text, 640, y + 19, { color: INK.cream, size: 12.5, weight: 700, align: 'center' });
  ctx.restore();
}

export function drawMessageToast(ctx, state) {
  if (!state.message || state.timeSec > state.messageUntil) return;
  const w = Math.min(760, 40 + state.message.length * 8.2);
  panel(ctx, 640 - w / 2, 122, w, 40, { radius: 12, edge: INK.amber, edgeWidth: 2.2 });
  label(ctx, state.message, 640, 148, {
    color: '#ffffff', size: 16, weight: 800, align: 'center',
  });
}

export function drawStallWarning(ctx, state) {
  if (!state.flight.stalled) return;
  if (pulse(state.timeSec, 0.55) < 0.35) return;
  roundedRect(ctx, 548, 168, 184, 42, 10);
  ctx.fillStyle = INK.redDeep;
  ctx.fill();
  ctx.strokeStyle = '#ffb3b3';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, '⚠ STALL — HIDUNG TURUN', 640, 195, {
    color: '#ffffff', size: 16, weight: 800, align: 'center',
  });
}

export function drawFuelPlannerStrip(ctx, state, x = 14, y = 458, w = 372) {
  const burn = state.stats.burnPerHour * (0.45 + state.flight.throttle * 0.95);
  const enduranceMin = burn > 0 ? (state.flight.fuelGal / burn) * 60 : 0;
  const rangeNm = (enduranceMin / 60) * state.flight.groundSpeedKt;
  panel(ctx, x, y, w, 54, { radius: 12 });
  label(ctx, 'FUEL PLANNER', x + 14, y + 21, { color: INK.amber, size: 12, weight: 800 });
  label(ctx, `burn ${burn.toFixed(1)} gal/j · endurance ${Math.floor(enduranceMin / 60)}j ${Math.round(enduranceMin % 60)}m · jangkauan ${Math.round(rangeNm)} nm`,
    x + 14, y + 41, { color: INK.cream, size: 13, weight: 800 });
  label(ctx, state.flight.fuelGal < 12 ? 'BINGO DEKAT' : 'CADANGAN AMAN', x + w - 14, y + 21, {
    color: state.flight.fuelGal < 12 ? INK.red : INK.green, size: 12, weight: 800, align: 'right',
  });
  void clamp;
}
