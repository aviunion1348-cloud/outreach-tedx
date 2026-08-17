// Per-section ambient bed. Real seamless loops, crossfaded on route change.
// Deliberately audible, with a persisted volume and a mute control. Browsers
// block autoplay until a gesture, so we arm on the first pointer/key event.

type State = { src: string | null; vol: number; muted: boolean };

class Ambient {
  private el: HTMLAudioElement | null = null;
  private armed = false;
  private pending: string | null = null;
  private fadeTimer: number | null = null;
  state: State = { src: null, vol: 0.62, muted: false };
  private listeners = new Set<() => void>();

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }
  private emit() { this.listeners.forEach((f) => f()); }

  /** Call once from the shell. Sets up the unlock-on-first-gesture handler. */
  init() {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("txj:ambient");
      if (raw) {
        const p = JSON.parse(raw) as Partial<State>;
        if (typeof p.vol === "number") this.state.vol = Math.max(0, Math.min(1, p.vol));
        if (typeof p.muted === "boolean") this.state.muted = p.muted;
      }
    } catch { /* ignore */ }

    const unlock = () => {
      this.armed = true;
      if (this.pending) { const s = this.pending; this.pending = null; void this.play(s); }
      else if (this.el) void this.el.play().catch(() => {});
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true });
    this.emit();
  }

  private persist() {
    try {
      localStorage.setItem("txj:ambient", JSON.stringify({ vol: this.state.vol, muted: this.state.muted }));
    } catch { /* ignore */ }
  }

  private target() { return this.state.muted ? 0 : this.state.vol; }

  /** Crossfade to a new loop. Passing null fades out and stops. */
  async play(src: string | null) {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (this.state.src === src) return;
    this.state.src = src;
    this.emit();

    if (!src) { this.stop(); return; }
    if (!this.armed) { this.pending = src; return; }

    const old = this.el;
    const a = new Audio(src);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    this.el = a;
    try { await a.play(); } catch { this.pending = src; return; }

    const dur = 700;
    const t0 = performance.now();
    const from = old?.volume ?? 0;
    const to = this.target();
    if (this.fadeTimer) cancelAnimationFrame(this.fadeTimer);
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      a.volume = Math.max(0, Math.min(1, to * k));
      if (old) old.volume = Math.max(0, from * (1 - k));
      if (k < 1) this.fadeTimer = requestAnimationFrame(step);
      else if (old) { old.pause(); old.src = ""; }
    };
    this.fadeTimer = requestAnimationFrame(step);
  }

  stop() {
    if (this.el) {
      const el = this.el;
      const from = el.volume; const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 400);
        el.volume = Math.max(0, from * (1 - k));
        if (k < 1) requestAnimationFrame(step);
        else { el.pause(); el.src = ""; }
      };
      requestAnimationFrame(step);
      this.el = null;
    }
  }

  setVolume(v: number) {
    this.state.vol = Math.max(0, Math.min(1, v));
    if (this.el && !this.state.muted) this.el.volume = this.state.vol;
    this.persist(); this.emit();
  }
  setMuted(m: boolean) {
    this.state.muted = m;
    if (this.el) this.el.volume = m ? 0 : this.state.vol;
    this.persist(); this.emit();
  }
  toggleMuted() { this.setMuted(!this.state.muted); }
}

export const ambient = new Ambient();
