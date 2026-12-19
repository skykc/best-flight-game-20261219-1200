// Shared canvas drawing primitives for every SENJA RUNWAY renderer:
// panels, labels, bars, chips and number formatting in one visual language.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const INK = {
  panel: 'rgba(13,17,30,0.88)',
  panelSoft: 'rgba(16,21,38,0.78)',
  panelEdge: 'rgba(255,196,120,0.55)',
  cream: '#ffe9c4',
  amber: '#ffb454',
  amberHot: '#ff8a3d',
  cyan: '#7fe7ff',
  green: '#8dff9a',
  red: '#ff5d5d',
  redDeep: '#c62828',
  muted: '#b9c4de',
  faint: '#7e8aa8',
  dark: '#0d1120',
};

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function wrapDegrees(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function headingLabel(deg) {
  return String(Math.round(wrapDegrees(deg))).padStart(3, '0') + '°';
}

export function fmtInt(value) {
  return Math.round(value).toLocaleString('en-US');
}

export function fmtSigned(value, digits = 0) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '±';
  return sign + Math.abs(value).toFixed(digits);
}

export function fmtClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, options = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = options.flat ? 0 : 14;
  ctx.shadowOffsetY = options.flat ? 0 : 4;
  roundedRect(ctx, x, y, w, h, options.radius ?? 12);
  ctx.fillStyle = options.fill ?? INK.panel;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = options.edge ?? INK.panelEdge;
  ctx.lineWidth = options.edgeWidth ?? 1.6;
  ctx.stroke();
  if (options.title) {
    ctx.fillStyle = options.titleColor ?? INK.amber;
    ctx.font = '800 15px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(options.title, x + 14, y + 24);
    ctx.strokeStyle = 'rgba(255,196,120,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 32);
    ctx.lineTo(x + w - 12, y + 32);
    ctx.stroke();
  }
  ctx.restore();
}

export function label(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.fillStyle = options.color ?? INK.cream;
  ctx.font = `${options.weight ?? 700} ${options.size ?? 15}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  if (options.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function wrappedLines(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines;
}

export function drawWrapped(ctx, text, x, y, maxWidth, options = {}) {
  const size = options.size ?? 14;
  const font = `${options.weight ?? 600} ${size}px "Segoe UI", Arial, sans-serif`;
  const lines = wrappedLines(ctx, text, maxWidth, font);
  const lineHeight = options.lineHeight ?? size + 5;
  lines.forEach((line, i) => {
    label(ctx, line, x, y + i * lineHeight, {
      color: options.color ?? INK.cream,
      size,
      weight: options.weight ?? 600,
      align: options.align ?? 'left',
    });
  });
  return lines.length * lineHeight;
}

export function meterBar(ctx, x, y, w, h, fraction, options = {}) {
  const f = clamp(fraction, 0, 1);
  ctx.save();
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (f > 0.01) {
    roundedRect(ctx, x, y, Math.max(h, w * f), h, h / 2);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, options.from ?? '#ffb454');
    grad.addColorStop(1, options.to ?? '#ff8a3d');
    ctx.fillStyle = options.solid ?? grad;
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,233,196,0.35)';
  ctx.lineWidth = 1;
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (options.tickAt !== undefined) {
    const tx = x + w * clamp(options.tickAt, 0, 1);
    ctx.strokeStyle = INK.red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, y - 3);
    ctx.lineTo(tx, y + h + 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function chip(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.font = `800 ${options.size ?? 13}px "Segoe UI", Arial, sans-serif`;
  const w = ctx.measureText(text).width + 20;
  const h = options.height ?? 24;
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = options.fill ?? 'rgba(255,180,84,0.18)';
  ctx.fill();
  ctx.strokeStyle = options.edge ?? 'rgba(255,196,120,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = options.color ?? INK.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return w;
}

export function keyCap(ctx, text, x, y, options = {}) {
  ctx.save();
  ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
  const w = Math.max(26, ctx.measureText(text).width + 14);
  roundedRect(ctx, x, y, w, 24, 6);
  ctx.fillStyle = options.hot ? INK.amber : '#232a44';
  ctx.fill();
  ctx.strokeStyle = options.hot ? '#ffe9c4' : 'rgba(185,196,222,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = options.hot ? '#241304' : INK.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 13);
  ctx.restore();
  return w;
}

export function statusColor(fraction, invert = false) {
  const f = invert ? 1 - fraction : fraction;
  if (f >= 0.55) return INK.green;
  if (f >= 0.3) return INK.amber;
  return INK.red;
}

export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pulse(timeSeconds, period = 1) {
  return 0.5 + 0.5 * Math.sin((timeSeconds / period) * Math.PI * 2);
}
