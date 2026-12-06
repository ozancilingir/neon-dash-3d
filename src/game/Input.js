// Input.js — Space / ArrowUp / W + Left-Click / Touch for jump; Shift / Right-Click for dash.

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight']);

export class Input {
  constructor(target = window) {
    this.keys = new Set();
    this.pointers = new Set();
    this.presses = 0; // fresh jump presses since last consume (for jump buffering)
    this.dashPresses = 0; // fresh dash presses since last consume
    this.mustRelease = false; // ignore "held" until everything is released
    this.listeners = {
      pause: [],
      mute: [],
      restart: [],
      checkpoint: [],
      removeCheckpoint: [],
      navLeft: [],
      navRight: [],
    };

    window.addEventListener('keydown', (e) => {
      if (JUMP_KEYS.has(e.code)) {
        e.preventDefault();
        if (!e.repeat && !this.keys.has(e.code)) {
          this.keys.add(e.code);
          this._press();
        }
      } else if (DASH_KEYS.has(e.code)) {
        e.preventDefault();
        if (!e.repeat) this.dashPresses++;
      } else if (!e.repeat) {
        if (e.code === 'Escape' || e.code === 'KeyP') this._emit('pause');
        else if (e.code === 'KeyM') this._emit('mute');
        else if (e.code === 'KeyR') this._emit('restart');
        else if (e.code === 'KeyZ' || e.code === 'KeyC') this._emit('checkpoint');
        else if (e.code === 'KeyX') this._emit('removeCheckpoint');
        else if (e.code === 'ArrowLeft') this._emit('navLeft');
        else if (e.code === 'ArrowRight') this._emit('navRight');
      }
    });
    window.addEventListener('keyup', (e) => {
      if (JUMP_KEYS.has(e.code)) {
        e.preventDefault();
        this.keys.delete(e.code);
        this._checkRelease();
      }
    });

    // Pointer events cover mouse, touch and pen without double-firing.
    target.addEventListener('pointerdown', (e) => {
      if (e.target.closest && e.target.closest('[data-ui]')) return; // UI buttons
      if (e.pointerType === 'mouse' && e.button === 2) {
        e.preventDefault();
        this.dashPresses++;
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      this.pointers.add(e.pointerId);
      this._press();
    });
    const up = (e) => {
      this.pointers.delete(e.pointerId);
      this._checkRelease();
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', () => this.releaseAll());
    target.addEventListener('contextmenu', (e) => e.preventDefault());
    // Stop iOS double-tap zoom / scrolling
    target.addEventListener(
      'touchstart',
      (e) => {
        if (e.target.closest && e.target.closest('[data-ui]')) return;
        e.preventDefault();
      },
      { passive: false },
    );
  }

  _press() {
    this.presses++;
  }

  _checkRelease() {
    if (this.keys.size === 0 && this.pointers.size === 0) this.mustRelease = false;
  }

  _emit(name) {
    for (const fn of this.listeners[name]) fn();
  }

  on(name, fn) {
    this.listeners[name].push(fn);
  }

  /** True while any jump input is held down. */
  get held() {
    return !this.mustRelease && (this.keys.size > 0 || this.pointers.size > 0);
  }

  /** Returns number of fresh jump presses since the last call and clears them. */
  consumePresses() {
    const n = this.presses;
    this.presses = 0;
    return n;
  }

  /** Returns number of fresh dash presses since the last call and clears them. */
  consumeDashPresses() {
    const n = this.dashPresses;
    this.dashPresses = 0;
    return n;
  }

  /** After menus: the current hold must be released before it counts as a jump. */
  blockUntilRelease() {
    this.presses = 0;
    this.dashPresses = 0;
    if (this.keys.size || this.pointers.size) this.mustRelease = true;
  }

  releaseAll() {
    this.keys.clear();
    this.pointers.clear();
    this.mustRelease = false;
  }
}
