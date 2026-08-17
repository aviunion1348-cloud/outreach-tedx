"use client";

// Per-section background stack for 002..007.
//   layer 0  procedural mp4 loop (unique scene per section)
//   layer 1  live interactive WebGL layer (pointer reactive)
//   layer 2  vignette + tint so foreground copy stays readable
// Home and 001_FIELD never mount this: they keep the original treatment.

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sectionFor } from "@/lib/sections";
import { ambient } from "@/lib/ambient";
import SectionFX from "./SectionFX";

export default function SectionBackdrop() {
  const pathname = usePathname();
  const section = sectionFor(pathname);
  const vref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    ambient.init();
  }, []);

  useEffect(() => {
    void ambient.play(section ? section.audio : null);
  }, [section]);

  useEffect(() => {
    const root = document.documentElement;
    if (section) {
      root.style.setProperty("--sec-accent", section.accent);
      root.style.setProperty("--sec-accent-soft", section.accentSoft);
      root.style.setProperty("--sec-font", section.fontVar);
      root.setAttribute("data-section", section.id);
    } else {
      root.style.removeProperty("--sec-accent");
      root.style.removeProperty("--sec-accent-soft");
      root.style.removeProperty("--sec-font");
      root.removeAttribute("data-section");
    }
  }, [section]);

  const vsrc = section?.video;
  useEffect(() => {
    setReady(false);
    const el = vref.current;
    if (!el) return;
    el.load();
    const onOk = () => { setReady(true); el.play().catch(() => {}); };
    el.addEventListener("loadeddata", onOk);
    return () => el.removeEventListener("loadeddata", onOk);
  }, [vsrc]);

  if (!section) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black" aria-hidden>
      {!reduced && (
        <video
          key={section.video}
          ref={vref}
          src={section.video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        />
      )}
      {!reduced && <SectionFX section={section} />}

      <div
        className="absolute inset-0 z-[2]"
        style={{
          background:
            `radial-gradient(120% 90% at 50% 0%, transparent 0%, rgba(0,0,0,.35) 55%, rgba(0,0,0,.78) 100%),` +
            `linear-gradient(to bottom, rgba(0,0,0,.62) 0%, rgba(0,0,0,.28) 32%, rgba(0,0,0,.55) 72%, rgba(0,0,0,.88) 100%)`,
        }}
      />
      <div
        className="absolute inset-0 z-[3] opacity-[0.16]"
        style={{ background: `radial-gradient(70% 60% at 50% 45%, ${section.accent}, transparent 70%)`, mixBlendMode: "screen" }}
      />
      <div className="absolute bottom-5 right-6 z-[4] select-none font-mono text-[10px] tracking-[0.42em]"
           style={{ color: section.accent, opacity: 0.5 }}>
        {section.code}_{section.label}
      </div>
    </div>
  );
}
