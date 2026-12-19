// Codex / garage renderer: four aircraft cards, the 24-refit wall in
// four families, and the career ladder. Spending points here changes
// the numbers the DECISION panel prices on the next sortie.

import { INK, label, panel, meterBar, chip, keyCap, fmtInt, roundedRect, drawWrapped } from './render-common.js';
import { AIRCRAFT } from './data-aircraft.js';
import { REFITS, REFIT_FAMILIES, refitsByFamily } from './data-refits.js';
import { CAREER_RANKS } from './data-career.js';
import { drawSideProfileAircraft } from './render-aircraft.js';
import { careerSummary } from './mission-state.js';
import { drawCompactDecisionPanel } from './render-hud-panels.js';

export function drawGarageBackground(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#1c2138');
  grad.addColorStop(0.55, '#2a2438');
  grad.addColorStop(1, '#171a2a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Hangar arch ribs.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,196,120,0.16)';
  ctx.lineWidth = 10;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(640, 760, 430 + i * 105, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // Warm work lamps.
  for (const lx of [180, 460, 820, 1100]) {
    const glow = ctx.createRadialGradient(lx, 80, 4, lx, 80, 110);
    glow.addColorStop(0, 'rgba(255,205,140,0.5)');
    glow.addColorStop(1, 'rgba(255,205,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 120, -30, 240, 220);
    ctx.beginPath();
    ctx.arc(lx, 80, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe3ae';
    ctx.fill();
  }
  // Concrete floor with painted guide lines.
  ctx.fillStyle = '#232638';
  ctx.fillRect(0, 618, 1280, 102);
  ctx.strokeStyle = 'rgba(255,180,84,0.5)';
  ctx.lineWidth = 4;
  ctx.setLineDash([26, 18]);
  ctx.beginPath();
  ctx.moveTo(0, 652);
  ctx.lineTo(1280, 652);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  void state;
}

export function drawAircraftCards(ctx, state) {
  const { rank } = careerSummary(state);
  label(ctx, 'GARASI & CODEX — PILIH PESAWAT (tombol A/D atau klik kartu)', 24, 104, {
    color: INK.amber, size: 17, weight: 800,
  });
  AIRCRAFT.forEach((plane, i) => {
    const x = 24 + i * 312;
    const y = 116;
    const w = 296;
    const h = 196;
    const selected = plane.id === state.plane.id;
    const locked = plane.unlockRank > rank.level;
    panel(ctx, x, y, w, h, {
      radius: 14,
      edge: selected ? INK.amber : 'rgba(255,196,120,0.35)',
      edgeWidth: selected ? 3 : 1.4,
      fill: selected ? 'rgba(52,40,28,0.94)' : 'rgba(16,21,38,0.92)',
    });
    label(ctx, plane.name, x + 14, y + 28, { color: '#ffffff', size: 19, weight: 800 });
    label(ctx, plane.role, x + w - 14, y + 28, { color: INK.cyan, size: 12, weight: 800, align: 'right' });
    // Sky window behind the profile drawing.
    const sky = ctx.createLinearGradient(0, y + 38, 0, y + 118);
    sky.addColorStop(0, '#3a4a78');
    sky.addColorStop(0.7, '#c97a52');
    sky.addColorStop(1, '#5d7a3d');
    roundedRect(ctx, x + 12, y + 38, w - 24, 80, 10);
    ctx.fillStyle = sky;
    ctx.fill();
    drawSideProfileAircraft(ctx, plane, x + w / 2, y + 80, 218, { registration: true });
    const stats = [
      `Cruise ${plane.cruiseKnots} kt · stall ${plane.stallKnots} · climb ${plane.climbFpm} fpm`,
      `Fuel ${plane.fuelGallons} gal · burn ${plane.burnPerHour} gal/j · cargo ${plane.cargoKg} kg`,
      `Strip ${plane.stripNeedM} m · x-wind ${plane.crosswindLimitKt} kt · ${plane.mailSacks} karung`,
    ];
    stats.forEach((line, li) => {
      label(ctx, line, x + 14, y + 132 + li * 16, { color: INK.cream, size: 12.5, weight: 700 });
    });
    if (locked) {
      roundedRect(ctx, x + 12, y + 38, w - 24, 80, 10);
      ctx.fillStyle = 'rgba(10,12,22,0.62)';
      ctx.fill();
      label(ctx, `🔒 RANK ${plane.unlockRank} — ${CAREER_RANKS[plane.unlockRank].title}`, x + w / 2, y + 84, {
        color: INK.amber, size: 15, weight: 800, align: 'center',
      });
    }
    if (selected) chip(ctx, 'DIPAKAI MUSIM INI', x + 14, y + h - 30, { size: 11, height: 22 });
    else label(ctx, plane.priceNote, x + 14, y + h - 12, { color: INK.muted, size: 12, weight: 700 });
  });
}

export function drawRefitWall(ctx, state) {
  const top = 330;
  label(ctx, `DINDING REFIT — ${state.ownedRefits.length}/24 TERPASANG · POIN MUSIM ${fmtInt(state.seasonPoints)} (klik / panah + Enter)`,
    24, top, { color: INK.amber, size: 17, weight: 800 });
  REFIT_FAMILIES.forEach((family, fi) => {
    const x = 24 + fi * 312;
    const w = 296;
    panel(ctx, x, top + 12, w, 238, { radius: 14 });
    label(ctx, family.name, x + 14, top + 38, { color: family.color, size: 15, weight: 800 });
    const ownedInFamily = refitsByFamily(family.id)
      .filter((refit) => state.ownedRefits.includes(refit.id)).length;
    label(ctx, `${ownedInFamily}/6`, x + w - 14, top + 38, {
      color: INK.muted, size: 14, weight: 800, align: 'right',
    });
    refitsByFamily(family.id).forEach((refit, ri) => {
      const ry = top + 52 + ri * 32;
      const owned = state.ownedRefits.includes(refit.id);
      const selected = REFITS[state.selectedRefitIndex]?.id === refit.id;
      const affordable = state.seasonPoints >= refit.cost;
      roundedRect(ctx, x + 10, ry, w - 20, 28, 8);
      ctx.fillStyle = selected ? 'rgba(255,180,84,0.26)' : owned ? 'rgba(141,255,154,0.12)' : 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = selected ? INK.amber : owned ? 'rgba(141,255,154,0.55)' : 'rgba(185,196,222,0.25)';
      ctx.lineWidth = selected ? 2.2 : 1.1;
      ctx.stroke();
      label(ctx, owned ? '✓' : affordable ? '○' : '·', x + 22, ry + 20, {
        color: owned ? INK.green : affordable ? INK.amber : INK.faint, size: 15, weight: 800,
      });
      label(ctx, refit.name, x + 42, ry + 19, {
        color: owned ? INK.muted : '#ffffff', size: 12, weight: 800,
      });
      label(ctx, owned ? refit.effect : `${refit.effect} · ${refit.cost}`, x + w - 20, ry + 19, {
        color: owned ? INK.green : affordable ? INK.cyan : INK.faint,
        size: 11.5, weight: 800, align: 'right',
      });
    });
  });
}

export function drawCareerLadder(ctx, state) {
  const x = 24;
  const y = 592;
  const w = 760;
  panel(ctx, x, y, w, 92, { radius: 14, title: 'TANGGA KARIER KURIR POS' });
  const { rank, next } = careerSummary(state);
  CAREER_RANKS.forEach((entry, i) => {
    const cx = x + 84 + i * 148;
    const reached = entry.level <= rank.level;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y + 58, 17, 0, Math.PI * 2);
    ctx.fillStyle = reached ? INK.amber : '#2a2f47';
    ctx.fill();
    ctx.strokeStyle = reached ? '#ffe9c4' : INK.faint;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, String(entry.level), cx, y + 64, {
      color: reached ? '#241304' : INK.muted, size: 16, weight: 800, align: 'center',
    });
    if (i < CAREER_RANKS.length - 1) {
      ctx.strokeStyle = entry.level < rank.level ? INK.amber : 'rgba(185,196,222,0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 19, y + 58);
      ctx.lineTo(cx + 129, y + 58);
      ctx.stroke();
    }
    ctx.restore();
    label(ctx, entry.title, cx, y + 88, {
      color: reached ? INK.cream : INK.faint, size: 11.5, weight: 800, align: 'center',
    });
  });
  if (next) {
    label(ctx, `Berikut: ${next.title} — butuh ${next.sacksNeeded} karung & skor ${fmtInt(next.scoreNeeded)} (${next.perk})`,
      x + w - 14, y + 24, { color: INK.cyan, size: 12.5, weight: 800, align: 'right' });
  }
}

export function drawCodexScene(ctx, state) {
  drawGarageBackground(ctx, state);
  drawAircraftCards(ctx, state);
  drawRefitWall(ctx, state);
  drawCareerLadder(ctx, state);
  // Compact garage decision at bottom right; the selected refit is
  // highlighted on the wall and named in the buy option.
  drawCompactDecisionPanel(ctx, state, 800, 592, 456);
  void keyCap;
  void meterBar;
  void drawWrapped;
}
