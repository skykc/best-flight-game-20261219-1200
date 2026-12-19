// Keyboard and mouse controls: stick, throttle, flaps, gear, decisions,
// garage selection and scene switching. One handler table, no surprises.

export class InputControls {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.mouseDown = false;
    this.mouseX = 640;
    this.mouseY = 360;
    this.bindKeyboard();
    this.bindMouse();
  }

  bindKeyboard() {
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
      if (event.repeat) return;
      this.keys.add(key);
      this.callbacks.onKeyDown?.(key, event);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  bindMouse() {
    const toGameCoords = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 1280,
        y: ((event.clientY - rect.top) / rect.height) * 720,
      };
    };
    this.canvas.addEventListener('pointerdown', (event) => {
      const point = toGameCoords(event);
      this.mouseDown = true;
      this.mouseX = point.x;
      this.mouseY = point.y;
      this.callbacks.onPointerDown?.(point.x, point.y);
    });
    this.canvas.addEventListener('pointermove', (event) => {
      const point = toGameCoords(event);
      this.mouseX = point.x;
      this.mouseY = point.y;
    });
    window.addEventListener('pointerup', () => {
      this.mouseDown = false;
    });
    this.canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.callbacks.onWheel?.(event.deltaY < 0 ? 1 : -1);
    }, { passive: false });
  }

  flightInput() {
    const keys = this.keys;
    let pitchDelta = 0;
    let rollDelta = 0;
    let throttleDelta = 0;
    if (keys.has('arrowup') || keys.has('w')) pitchDelta += 1;
    if (keys.has('arrowdown') || keys.has('s')) pitchDelta -= 1;
    if (keys.has('arrowleft') || keys.has('a')) rollDelta -= 1;
    if (keys.has('arrowright') || keys.has('d')) rollDelta += 1;
    if (keys.has('shift')) throttleDelta += 1;
    if (keys.has('control')) throttleDelta -= 1;
    if (keys.has('+') || keys.has('=')) throttleDelta += 1;
    if (keys.has('-') || keys.has('_')) throttleDelta -= 1;
    // Dragging on the canvas works as a stick: offset from centre steers.
    if (this.mouseDown) {
      rollDelta += Math.max(-1, Math.min(1, (this.mouseX - 640) / 260));
      pitchDelta += Math.max(-1, Math.min(1, (360 - this.mouseY) / 220));
    }
    return { pitchDelta, rollDelta, throttleDelta };
  }
}

export const CONTROL_HELP = [
  ['W A S D / ←↑→↓', 'stick: pitch & roll'],
  ['Shift / Ctrl', 'throttle naik / turun'],
  ['1 / 2', 'pilih keputusan berbiaya'],
  ['F', 'flap 0-1-2'],
  ['G', 'gear turun / naik'],
  ['Space', 'jatuhkan karung di ring / konfirmasi'],
  ['Tab', 'garasi & codex refit'],
  ['L', 'ledger musim & recorder'],
  ['Enter', 'terbang / sortie berikutnya'],
  ['P', 'jeda'],
  ['M', 'suara on/off'],
  ['Mouse drag', 'stick alternatif · klik panel keputusan'],
];
