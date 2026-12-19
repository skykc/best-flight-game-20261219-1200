// Season ledger renderer: the twelve-sortie book, flight-recorder
// traces (altitude, speed, fuel), career summary and next-load decision.

import { INK, label, panel, meterBar, fmtInt, roundedRect, chip } from './render-common.js';
import { SORTIES, seasonTotals } from './data-sorties.js';
import { careerSummary } from './mission-state.js';
import { drawCompactDecisionPanel } from './render-hud-panels.js';
import { drawSideProfileAircraft } from './render-aircraft.js';

export function drawLedgerBackground(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#1a1f36');
  grad.addColorStop(0.6, '#241f33');
  grad.addColorStop(1, '#141726');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Sunset window band behind the desk.
  const sky = ctx.createLinearGradient(0, 70, 0, 300);
  sky.addColorStop(0, '#35406e');
  sky.addColorStop(0.65, '#b4654f');
  sky.addColorStop(1, '#ffc98a');
  roundedRect(ctx, 24, 84, 1232, 150, 16);
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.save();
  roundedRect(ctx, 24, 84, 1232, 150, 16);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(1080, 196, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe3ae';
  ctx.fill();
  ctx.fillStyle = 'rgba(58,48,80,0.85)';
  ctx.beginPath();
  ctx.moveTo(24, 234);
  ctx.lineTo(220, 168);
  ctx.lineTo(360, 214);
  ctx.lineTo(560, 156);
  ctx.lineTo(760, 220);
  ctx.lineTo(980, 180);
  ctx.lineTo(1256, 234);
  ctx.closePath();
  ctx.fill();
  // Window mullions.
  ctx.fillStyle = 'rgba(16,18,32,0.9)';
  for (let i = 1; i < 6; i += 1) ctx.fillRect(24 + i * 205, 84, 8, 150);
  ctx.restore();
  roundedRect(ctx, 24, 84, 1232, 150, 16);
  ctx.strokeStyle = 'rgba(255,196,120,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, 'BUKU MUSIM — LEDGER & FLIGHT RECORDER', 40, 112, {
    color: '#ffffff', size: 20, weight: 800, shadow: true,
  });
  label(ctx, 'Setiap keputusan tercatat: tembus front, divert, go-around, dan harga yang dibayar.',
    40, 136, { color: INK.cream, size: 14, weight: 700, shadow: true });
  drawSideProfileAircraft(ctx, state.plane, 252, 196, 240, { registration: true });
  const { rank, next } = careerSummary(state);
  chip(ctx, `${rank.title.toUpperCase()} · SKOR ${fmtInt(state.score)}`, 520, 158, { size: 13, height: 28 });
  if (next) {
    label(ctx, `Menuju ${next.title}: ${state.mailDelivered}/${next.sacksNeeded} karung · skor ${fmtInt(state.score)}/${fmtInt(next.scoreNeeded)}`,
      520, 208, { color: '#ffffff', size: 14, weight: 800, shadow: true });
  }
}

export function drawSortieLedgerTable(ctx, state) {
  const x = 24;
  const y = 248;
  const w = 742;
  panel(ctx, x, y, w, 330, { radius: 14, title: '12 SORTIE MUSIM INI — HASIL & HARGA KEPUTUSAN' });
  const columns = [
    { title: 'SORTIE', dx: 14 }, { title: 'RUTE', dx: 76 }, { title: 'FRONT', dx: 400 },
    { title: 'HASIL', dx: 516 }, { title: 'SKOR', dx: 622 },
  ];
  for (const col of columns) {
    label(ctx, col.title, x + col.dx, y + 54, { color: INK.faint, size: 11, weight: 800 });
  }
  SORTIES.forEach((sortie, i) => {
    const ry = y + 66 + i * 21.5;
    const isCurrent = i === state.sortieIndex;
    const log = state.seasonLog[i];
    if (isCurrent) {
      roundedRect(ctx, x + 8, ry - 15, w - 16, 20, 6);
      ctx.fillStyle = 'rgba(255,180,84,0.2)';
      ctx.fill();
      ctx.strokeStyle = INK.amber;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fillRect(x + 8, ry - 15, w - 16, 20);
    }
    label(ctx, `S${String(i + 1).padStart(2, '0')}`, x + 14, ry, {
      color: isCurrent ? INK.amber : INK.muted, size: 12.5, weight: 800,
    });
    label(ctx, sortie.name, x + 76, ry, {
      color: isCurrent ? '#ffffff' : INK.cream, size: 12.5, weight: isCurrent ? 800 : 600,
    });
    label(ctx, `${sortie.distanceNm} nm · ${sortie.mailSacks} krg`, x + 308, ry, {
      color: INK.faint, size: 11.5, weight: 700,
    });
    label(ctx, sortie.front.replace('-', ' ').toUpperCase(), x + 400, ry, {
      color: INK.cyan, size: 11, weight: 800,
    });
    const result = log ? log.result : i < state.sortieIndex ? 'TERKIRIM' : 'MENUNGGU';
    const resultColor = result === 'TERKIRIM' ? INK.green
      : result === 'DIVERT' ? INK.amber
        : result === 'BERLANGSUNG' ? INK.cyan : INK.faint;
    label(ctx, result, x + 516, ry, { color: resultColor, size: 12, weight: 800 });
    label(ctx, log && log.score ? fmtInt(log.score) : '—', x + 622, ry, {
      color: INK.cream, size: 12.5, weight: 800,
    });
    label(ctx, `bonus ${fmtInt(sortie.bonus)}`, x + w - 14, ry, {
      color: INK.faint, size: 11, weight: 700, align: 'right',
    });
  });
  const totals = seasonTotals();
  label(ctx, `Total musim: ${totals.distanceNm} nm · ${totals.mailSacks} karung · bonus maksimum ${fmtInt(totals.bonus)} · terkirim ${state.mailDelivered} karung`,
    x + 14, y + 322, { color: INK.cyan, size: 13, weight: 800 });
}

export function drawRecorderTraces(ctx, state) {
  const x = 782;
  const y = 248;
  const w = 474;
  const h = 196;
  panel(ctx, x, y, w, h, { radius: 14, title: 'FLIGHT RECORDER' });
  const plotX = x + 44;
  const plotY = y + 48;
  const plotW = w - 66;
  const plotH = h - 84;
  ctx.save();
  ctx.strokeStyle = 'rgba(185,196,222,0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const gy = plotY + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
  }
  const traces = [
    { key: 'altitudeFt', color: INK.cyan, min: state.sortie.elevationFt, max: state.sortie.elevationFt + 4200, name: 'ALT ft' },
    { key: 'speedKt', color: INK.amber, min: 40, max: 160, name: 'SPEED kt' },
    { key: 'fuelGal', color: INK.green, min: 0, max: state.stats.fuelGallons, name: 'FUEL gal' },
  ];
  for (const trace of traces) {
    ctx.strokeStyle = trace.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    state.recorder.forEach((sample, i) => {
      const px = plotX + (i / Math.max(1, state.recorder.length - 1)) * plotW;
      const fraction = (sample[trace.key] - trace.min) / (trace.max - trace.min);
      const py = plotY + plotH - Math.max(0, Math.min(1, fraction)) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  ctx.restore();
  let lx = x + 44;
  for (const trace of traces) {
    ctx.save();
    ctx.fillStyle = trace.color;
    ctx.fillRect(lx, y + h - 26, 18, 5);
    ctx.restore();
    label(ctx, trace.name, lx + 24, y + h - 17, { color: INK.cream, size: 12, weight: 800 });
    lx += 128;
  }
  label(ctx, `ALT ${fmtInt(state.flight.altitudeFt)} · ${Math.round(state.flight.airspeedKt)} kt · FUEL ${state.flight.fuelGal.toFixed(1)} gal`,
    x + w - 14, y + 24, { color: INK.cyan, size: 12.5, weight: 800, align: 'right' });
}

export function drawSeasonSummary(ctx, state) {
  const x = 782;
  const y = 458;
  const w = 474;
  panel(ctx, x, y, w, 120, { radius: 14, title: 'RINGKASAN MUSIM & DISIPLIN TERBANG' });
  const rows = [
    { name: 'Pos terkirim', value: state.mailDelivered / seasonTotals().mailSacks, text: `${state.mailDelivered}/${seasonTotals().mailSacks} karung` },
    { name: 'Refit terpasang', value: state.ownedRefits.length / 24, text: `${state.ownedRefits.length}/24 refit` },
    { name: 'Pendaratan bersih', value: state.landings / Math.max(1, state.landings + state.goArounds), text: `${state.landings} landing · ${state.goArounds} GA · ${state.diverted} divert` },
  ];
  rows.forEach((row, i) => {
    const ry = y + 48 + i * 26;
    label(ctx, row.name, x + 14, ry + 4, { color: INK.muted, size: 12.5, weight: 800 });
    meterBar(ctx, x + 168, ry - 7, 150, 12, row.value, { from: '#7fe7ff', to: '#8dff9a' });
    label(ctx, row.text, x + w - 14, ry + 4, { color: INK.cream, size: 12.5, weight: 800, align: 'right' });
  });
}

export function drawLedgerScene(ctx, state) {
  drawLedgerBackground(ctx, state);
  drawSortieLedgerTable(ctx, state);
  drawRecorderTraces(ctx, state);
  drawSeasonSummary(ctx, state);
  // Next-load decision under the ledger table.
  drawCompactDecisionPanel(ctx, state, 24, 592, 742);
}
