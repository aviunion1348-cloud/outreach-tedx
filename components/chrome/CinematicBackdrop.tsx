"use client";

import { useEffect, useRef, useState } from "react";

// Cinematic background for the TEDx app — cycles through real NASA public-domain
// space videos (bundled locally) with a rAF crossfade loop. Each video gives the
// app a living, cinematic backdrop with zero external dependency.

const VIDEOS = [
  "/video/earth2.mp4",
  "/video/galaxy.mp4",
  "/video/rocket.mp4",
  "/video/station.mp4",
];

const FADE_MS = 600;

export default function CinematicBackdrop() {
  const [idx, setIdx] = useState(0);
  const vRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(0);
  const fadingRef = useRef(false);
  const idxRef = useRef(0);

  const fadeTo = (el: HTMLVideoElement, target: number, duration: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const startO = parseFloat(el.style.opacity || "0") || 0;
    const diff = target - startO;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      el.style.opacity = String(startO + diff * p);
      if (p < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const next = () => {
    idxRef.current = (idxRef.current + 1) % VIDEOS.length;
    setIdx(idxRef.current);
  };

  useEffect(() => {
    const el = vRef.current;
    if (!el) return;
    const onLoaded = () => {
      el.style.opacity = "0";
      el.play().catch(() => {});
      fadeTo(el, 1, FADE_MS);
    };
    const onEnded = () => {
      fadeTo(el, 0, FADE_MS);
      setTimeout(() => next(), 200);
    };
    el.addEventListener("loadeddata", onLoaded);
    el.addEventListener("ended", onEnded);
    return () => {
      el.removeEventListener("loadeddata", onLoaded);
      el.removeEventListener("ended", onEnded);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black" aria-hidden>
      <video
        key={idx}
        ref={vRef}
        src={VIDEOS[idx]}
        autoPlay
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity: 0 }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/85" />
    </div>
  );
}
