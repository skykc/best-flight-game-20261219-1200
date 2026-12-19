// SENJA RUNWAY main loop: scene composition, decision consequences,
// ring gates, landing grading and the season flow between sorties.
// Kurir pos udara Nusantara: 12 sortie, 4 pesawat, 24 refit, 3 front cuaca.

import { createMissionState, applyScenePreset, flashMessage, advanceSortie, switchAircraft, buyRefit, recordFlightSample } from './mission-state.js';
import { stepFlight, touchdownGrade, damageFromTouchdown, applyDamage } from './flight-model.js';
import { decisionForScene } from './decision-engine.js';
import { drawTerrainScene } from './render-sky-terrain.js';
import { drawChaseAircraft } from './render-aircraft.js';
import { drawInstrumentPanel, drawSpeedTape, drawAltitudeTape, drawHeadingTape } from './render-instruments.js';
import {
  drawTitleBar, drawDecisionPanel, drawMissionPanel, drawStatusPanel,
  drawRadioBar, drawStoryStrip, drawScaleFooter, drawMessageToast,
  drawStallWarning, drawFuelPlannerStrip,
} from './render-hud-panels.js';
import { drawCodexScene } from './render-codex-garage.js';
import { drawLedgerScene } from './render-season-ledger.js';
import { InputControls } from './input-controls.js';
import { CockpitAudio } from './audio-synth.js';
import { REFITS } from './data-refits.js';
import { RADIO_LINES } from './data-career.js';
import { INK, label, panel } from './render-common.js';

const canvas = document.getElementById('flight-canvas');
const ctx = canvas.getContext('2d');
const bootNote = document.getElementById('boot-note');
const audio = new CockpitAudio();

const params = new URLSearchParams(window.location.search);
const shotScene = params.get('shot');
const validScenes = ['cover', 'approach', 'codex', 'ledger'];
const startScene = validScenes.includes(shotScene) ? shotScene : 'cover';
const state = createMissionState(startScene);
if (shotScene) state.timeSec = 3.25;
const shotFrozen = Boolean(shotScene);

let lastTimestamp = performance.now();
let recorderTimer = 0;
let ringTimer = 26;
let decisionClickZones = [];

function environmentFor(state) {
  const inFront = state.decisionMade === 'cross';
  return {
    inFront,
    turbulence: inFront ? state.front.turbulence : state.scene === 'approach' ? 0.72 : 0.34,
    downdraughtFpm: state.scene === 'approach' ? state.front.downdraughtFpm * 0.55 : inFront ? state.front.downdraughtFpm * 0.4 : 0,
    icingRisk: state.front.icingRisk,
    groundFt: state.sortie.elevationFt,
  };
}

function applyDecision(optionId) {
  const decision = decisionForScene(state);
  const option = decision.options.find((entry) => entry.id === optionId);
  if (!option) return;
  state.decisionMade = optionId;
  audio.ensureStarted();
  audio.decisionChime(option.tone === 'green' || option.tone === 'cyan');

  if (optionId === 'cross') {
    state.checklist[3].done = true;
    state.radioLine = 'Tembus front diterima. Jaga ring, jaga fuel, kami menunggu di strip.';
    flashMessage(state, `TEMBUS FRONT: bonus +${state.sortie.bonus} dipertaruhkan melawan ${state.front.short}.`);
  } else if (optionId === 'divert') {
    state.checklist[3].done = true;
    state.diverted += 1;
    state.radioLine = RADIO_LINES.diverted;
    flashMessage(state, `DIVERT ke ${state.sortie.divert}: pos terlambat, ${state.plane.name} pulang utuh.`);
    setTimeout(() => advanceSortie(state, 'DIVERT', 520), 2600);
  } else if (optionId === 'goaround') {
    state.goArounds += 1;
    state.flight.fuelGal = Math.max(0, state.flight.fuelGal - 3.8);
    state.flight.altitudeFt += 900;
    state.flight.verticalSpeedFpm = 720;
    state.flight.throttle = 0.92;
    state.flight.distanceToGoNm = 7.5;
    state.score += 180;
    state.radioLine = RADIO_LINES.goAround;
    flashMessage(state, 'GO-AROUND: fuel −3,8 gal, skor disiplin +180. Sirkuit kedua dimulai.');
    applyScenePreset(state, 'approach');
    state.flight.fuelGal = Math.max(6, state.flight.fuelGal - 3.8);
    state.decisionMade = 'goaround';
  } else if (optionId === 'commit') {
    state.radioLine = 'Komit mendarat. Flare di atas rumput, rem jangan dikunci.';
    flashMessage(state, `KOMIT MENDARAT di strip ${state.sortie.stripM} m — flare menentukan damage roda.`);
  } else if (optionId === 'buy') {
    const next = REFITS.find((refit) => !state.ownedRefits.includes(refit.id)
      && refit.cost <= state.seasonPoints);
    if (next) buyRefit(state, next.id);
    else flashMessage(state, 'Tidak ada refit terjangkau. Terbang lagi, kumpulkan poin.');
  } else if (optionId === 'save') {
    flashMessage(state, 'Poin ditabung untuk tangga karier. Pesawat apa adanya, pilotnya yang naik kelas.');
  } else if (optionId === 'heavy-mail') {
    state.flight.fuelGal = state.stats.fuelGallons * 0.78;
    flashMessage(state, `Pos penuh ${state.sortie.mailSacks} karung dimuat. Bonus +${state.sortie.bonus} menunggu.`);
    setTimeout(() => applyScenePreset(state, 'cover'), 1400);
  } else if (optionId === 'heavy-fuel') {
    state.flight.fuelGal = state.stats.fuelGallons;
    flashMessage(state, 'Tangki penuh, dua karung menunggu. Front boleh datang.');
    setTimeout(() => applyScenePreset(state, 'cover'), 1400);
  }
}

function handleKeyDown(key) {
  audio.ensureStarted();
  if (key === '1' || key === '2') {
    const decision = decisionForScene(state);
    applyDecision(decision.options[Number(key) - 1].id);
    return;
  }
  if (key === 'tab') {
    applyScenePreset(state, state.scene === 'codex' ? 'cover' : 'codex');
    return;
  }
  if (key === 'l') {
    applyScenePreset(state, state.scene === 'ledger' ? 'cover' : 'ledger');
    return;
  }
  if (key === 'enter') {
    if (state.scene === 'codex' || state.scene === 'ledger') applyScenePreset(state, 'cover');
    else if (state.scene === 'cover') applyScenePreset(state, 'approach');
    return;
  }
  if (key === 'p') {
    state.paused = !state.paused;
    flashMessage(state, state.paused ? 'JEDA — mesin idle, front menunggu.' : 'TERBANG LAGI.');
    return;
  }
  if (key === 'm') {
    flashMessage(state, audio.toggleMute() ? 'Suara mati.' : 'Suara kokpit hidup.');
    return;
  }
  if (state.scene === 'codex') {
    if (key === 'a' || key === 'arrowleft') switchAircraft(state, state.planeIndex - 1);
    if (key === 'd' || key === 'arrowright') switchAircraft(state, state.planeIndex + 1);
    if (key === 'arrowdown' || key === 's') {
      state.selectedRefitIndex = (state.selectedRefitIndex + 1) % REFITS.length;
    }
    if (key === 'arrowup' || key === 'w') {
      state.selectedRefitIndex = (state.selectedRefitIndex + REFITS.length - 1) % REFITS.length;
    }
    if (key === ' ') buyRefit(state, REFITS[state.selectedRefitIndex].id);
    return;
  }
  if (key === 'f') {
    state.flight.flaps = (state.flight.flaps + 1) % 3;
    flashMessage(state, `Flap ${state.flight.flaps}/2 — stall ${state.stats.stallKnots - state.flight.flaps * 3} kt, sink bertambah.`);
    audio.blip(520, 0.08, 'triangle', 0.04);
  }
  if (key === 'g') {
    state.flight.gearDown = !state.flight.gearDown;
    flashMessage(state, state.flight.gearDown ? 'Gear turun & terkunci. Drag naik, siap mendarat.' : 'Gear naik. Cruise bersih, jangan lupa sebelum strip.');
    audio.blip(390, 0.1, 'triangle', 0.04);
  }
  if (key === ' ') dropMailSack();
  if (key === 'r') {
    applyScenePreset(state, 'cover');
    state.decisionMade = null;
    flashMessage(state, 'Sortie diulang dari titik bingo fuel.');
  }
}

function dropMailSack() {
  const altError = Math.abs(state.flight.altitudeFt - state.ringAltitudeFt);
  if (state.ringsPassed < state.ringsTotal && altError < 260) {
    state.ringsPassed += 1;
    const bonus = Math.round(140 * state.stats.ringMultiplier);
    state.score += bonus;
    state.ringAltitudeFt = state.sortie.elevationFt + 2100 + ((state.ringsPassed * 373) % 1400);
    ringTimer = 30;
    flashMessage(state, `RING ${state.ringsPassed}/${state.ringsTotal} dilewati bersih: +${bonus} skor.`);
    audio.decisionChime(true);
    if (state.ringsPassed >= state.ringsTotal) {
      state.radioLine = 'Semua ring bersih. Final approach dibuka, Kapten.';
      setTimeout(() => applyScenePreset(state, 'approach'), 1800);
    }
  } else {
    flashMessage(state, `Ring terlewat: selisih ketinggian ${Math.round(altError)} ft dari gerbang.`);
    audio.decisionChime(false);
  }
}

function handlePointerDown(x, y) {
  audio.ensureStarted();
  for (const zone of decisionClickZones) {
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) {
      applyDecision(zone.id);
      return;
    }
  }
  if (state.scene === 'codex') {
    // Aircraft cards across the top.
    if (y >= 116 && y <= 312) {
      const index = Math.floor((x - 24) / 312);
      if (index >= 0 && index < 4) switchAircraft(state, index);
      return;
    }
    // Refit wall rows.
    if (y >= 382 && y <= 574) {
      const family = Math.floor((x - 24) / 312);
      const row = Math.floor((y - 382) / 32);
      if (family >= 0 && family < 4 && row >= 0 && row < 6) {
        const refit = REFITS[family * 6 + row];
        state.selectedRefitIndex = family * 6 + row;
        buyRefit(state, refit.id);
      }
    }
  }
}

const input = new InputControls(canvas, {
  onKeyDown: handleKeyDown,
  onPointerDown: handlePointerDown,
  onWheel: (direction) => {
    state.flight.throttle = Math.max(0, Math.min(1, state.flight.throttle + direction * 0.06));
  },
});
void input;

function updateFlight(dt) {
  if (state.paused || state.scene === 'codex' || state.scene === 'ledger') return;
  const controls = input.flightInput();
  stepFlight(state.flight, controls, state.stats, environmentFor(state), dt);
  state.mailWindowMin = Math.max(0, state.mailWindowMin - dt / 60);
  recorderTimer += dt;
  if (recorderTimer > 0.5) {
    recorderTimer = 0;
    recordFlightSample(state);
  }
  ringTimer -= dt;
  if (ringTimer <= 0 && state.scene === 'cover') {
    ringTimer = 30;
    dropMailSack();
  }
  if (state.scene === 'cover' && state.flight.distanceToGoNm <= 4.2) {
    applyScenePreset(state, 'approach');
    state.radioLine = RADIO_LINES.crosswind;
    audio.radioCall();
  }
  if (state.scene === 'approach' && state.flight.onGround) {
    const windAngle = ((state.flight.windFromDeg - state.sortie.headingDeg) * Math.PI) / 180;
    const crosswind = Math.abs(state.flight.windKt * Math.sin(windAngle));
    const grade = touchdownGrade(state.flight, state.stats, state.sortie, crosswind);
    state.damage = applyDamage(state.damage, damageFromTouchdown(grade, state.stats));
    state.landings += 1;
    audio.touchdownThud(grade.score);
    const delivered = grade.score >= 20;
    flashMessage(state, `${grade.label} ${grade.score}/100 · sink ${grade.sinkFpm} fpm · margin strip ${grade.stripMarginM} m`, 6);
    state.radioLine = delivered ? RADIO_LINES.delivered : RADIO_LINES.damage;
    const scoreDelta = delivered
      ? 900 + grade.score * 9 + state.sortie.bonus
      : 240;
    setTimeout(() => {
      advanceSortie(state, delivered ? 'TERKIRIM' : 'DIVERT', scoreDelta);
    }, 3200);
    state.flight.onGround = false;
    state.flight.altitudeFt = state.sortie.elevationFt + 900;
  }
  audio.update(state.flight);
}

function drawFlightScene() {
  drawTerrainScene(ctx, state);
  drawChaseAircraft(ctx, state);
  drawTitleBar(ctx, state);
  drawStoryStrip(ctx, state);
  drawHeadingTape(ctx, state, 640, 116);
  const { decision } = drawDecisionPanel(ctx, state, 14, 138, 372);
  decisionClickZones = decision.options.map((option, i) => ({
    id: option.id, x: 24, y: 138 + 64 + i * 128, w: 352, h: 118,
  }));
  drawFuelPlannerStrip(ctx, state, 14, 474, 372);
  drawControlsMiniPanel(ctx);
  drawMissionPanel(ctx, state, 906, 138, 360);
  drawStatusPanel(ctx, state, 906, 406, 360);
  drawRadioBar(ctx, state, 906, 514, 360);
  drawSpeedTape(ctx, state, 394, 176);
  drawAltitudeTape(ctx, state, 810, 176);
  drawInstrumentPanel(ctx, state);
  drawStallWarning(ctx, state);
  drawMessageToast(ctx, state);
  drawScaleFooter(ctx, state);
}

function drawControlsMiniPanel() {
  panel(ctx, 14, 534, 272, 34, { radius: 10, fill: 'rgba(13,17,30,0.88)' });
  label(ctx, 'WASD stick · Shift/Ctrl throttle · F flap · G gear', 26, 556, {
    color: INK.cream, size: 12, weight: 800,
  });
}

function drawScene() {
  decisionClickZones = [];
  if (state.scene === 'codex') {
    drawCodexScene(ctx, state);
    drawTitleBar(ctx, state);
    const decision = decisionForScene(state);
    decisionClickZones = decision.options.map((option, i) => ({
      id: option.id, x: 810 + i * 222, y: 626, w: 212, h: 50,
    }));
  } else if (state.scene === 'ledger') {
    drawLedgerScene(ctx, state);
    drawTitleBar(ctx, state);
    const decision = decisionForScene(state);
    decisionClickZones = decision.options.map((option, i) => ({
      id: option.id, x: 34 + i * 366, y: 626, w: 356, h: 50,
    }));
  } else {
    drawFlightScene();
    return;
  }
  drawMessageToast(ctx, state);
  drawScaleFooter(ctx, state);
}

function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  state.timeSec += dt;
  if (!shotFrozen) updateFlight(dt);
  drawScene();
  requestAnimationFrame(frame);
}

bootNote.classList.add('hidden');
drawScene();
requestAnimationFrame(frame);

// Exposed for playtest harnesses: read-only state snapshot hook.
window.__senjaRunwayState = () => JSON.parse(JSON.stringify({
  scene: state.scene,
  score: state.score,
  fuelGal: state.flight.fuelGal,
  airspeedKt: state.flight.airspeedKt,
  altitudeFt: state.flight.altitudeFt,
  decisionMade: state.decisionMade,
  ownedRefits: state.ownedRefits.length,
  plane: state.plane.id,
}));
