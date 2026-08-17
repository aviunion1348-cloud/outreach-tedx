"use client";

// Floating ambient control for the per-section soundtrack.
// Shows which bed is playing, a volume slider, and a mute toggle.
// Only appears on sections 002..007 (the ones that have their own bed).

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { sectionFor } from "@/lib/sections";
import { ambient } from "@/lib/ambient";

export default function AmbientControl() {
  const pathname = usePathname();
  const section = sectionFor(pathname);
  const [, force] = useState(0);
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => ambient.subscribe(() => force((n) => n + 1)), []);
  useEffect(() => {
    const on = () => setArmed(true);
    window.addEventListener("pointerdown", on, { once: true });
    window.addEventListener("keydown", on, { once: true });
    return () => {
      window.removeEventListener("pointerdown", on);
      window.removeEventListener("keydown", on);
    };
  }, []);

  if (!section) return null;
  const st = ambient.state;
  const acc = section.accent;

  return (
    <div className="fixed bottom-6 left-6 z-[900] flex items-end gap-2 print:hidden">
      <button
        type="button"
        aria-label={st.muted ? "Unmute section ambience" : "Mute section ambience"}
        onClick={() => { ambient.toggleMuted(); setOpen(true); }}
        className="btn relative flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition hover:scale-110"
        style={{ borderColor: `${acc}66`, background: "rgba(0,0,0,.55)", color: acc }}
      >
        {st.muted ? (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="m22 9-6 6M16 9l6 6" />
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
          </svg>
        )}
        {!st.muted && armed && (
          <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-3 items-end gap-[2px]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="ambient-bar" style={{ background: acc, animationDelay: `${i * 0.16}s` }} />
            ))}
          </span>
        )}
      </button>

      <div
        className="overflow-hidden rounded-2xl border backdrop-blur transition-all duration-300"
        style={{
          borderColor: `${acc}44`, background: "rgba(0,0,0,.6)",
          width: open ? 218 : 0, opacity: open ? 1 : 0,
        }}
        onMouseLeave={() => setOpen(false)}
      >
        <div className="px-3 py-2.5">
          <div className="mb-1 font-mono text-[9px] tracking-[0.3em]" style={{ color: acc }}>
            {section.code}_AMBIENCE
          </div>
          <div className="mb-2 text-[11px] text-white/60">
            {armed ? (st.muted ? "muted" : "playing") : "click anywhere to start"}
          </div>
          <input
            type="range" min={0} max={100} value={Math.round(st.vol * 100)}
            aria-label="Ambience volume"
            onChange={(e) => { ambient.setMuted(false); ambient.setVolume(Number(e.target.value) / 100); }}
            className="w-full"
            style={{ accentColor: acc }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Ambience settings"
        className="btn mb-0.5 rounded-full border px-2 py-1 font-mono text-[9px] tracking-[0.2em] backdrop-blur"
        style={{ borderColor: `${acc}44`, background: "rgba(0,0,0,.5)", color: acc }}
      >
        {open ? "–" : "VOL"}
      </button>
    </div>
  );
}
