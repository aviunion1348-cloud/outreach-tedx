"use client";

import { useEffect, useState } from "react";
import { fx } from "@/lib/audio";

// Bundles the lightweight global UX features: dark-mode toggle, scroll progress,
// back-to-top, cookie banner, skip-to-content, floating contact, UTM capture.

export function DarkModeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("txj-dark");
    if (saved !== null) setDark(saved === "1");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("txj-dark", dark ? "1" : "0");
  }, [dark]);
  return (
    <button
      onClick={() => { setDark(!dark); fx.play("tick"); }}
      className="btn btn-ghost !py-1.5 text-[11px]"
      title="Toggle dark mode"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setP(h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[950] h-[2px] bg-transparent">
      <div className="h-full bg-gradient-to-r from-[#eb0028] to-[#ff3b55]" style={{ width: `${p}%` }} />
    </div>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      onClick={() => { fx.play("whoosh"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
      className="fixed bottom-6 right-6 z-[900] flex h-11 w-11 items-center justify-center rounded-full bg-[#eb0028] text-white shadow-lg transition hover:scale-110"
      title="Back to top"
      aria-label="Back to top"
    >
      ↑
    </button>
  );
}

export function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("txj-cookie")) setShow(true);
  }, []);
  const accept = () => {
    localStorage.setItem("txj-cookie", "1");
    setShow(false);
    fx.play("success");
  };
  if (!show) return null;
  return (
    <div className="fixed bottom-4 left-4 right-4 z-[980] mx-auto max-w-md rounded-2xl border border-white/10 bg-black/80 p-4 backdrop-blur">
      <p className="text-sm text-white/80">We use cookies to make the platform work. No tracking beyond what&apos;s needed.</p>
      <button onClick={accept} className="btn btn-primary mt-3 w-full text-xs">Got it</button>
    </div>
  );
}

export function FloatingContact() {
  return (
    <a
      href="mailto:tedxbitjaipur@outreach"
      onClick={() => fx.play("open")}
      className="fixed bottom-20 right-6 z-[900] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur transition hover:scale-110"
      title="Contact us"
      aria-label="Contact"
    >
      ✉
    </a>
  );
}

export function SkipToContent() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[1000] focus:rounded-full focus:bg-[#eb0028] focus:px-4 focus:py-2 focus:text-white"
    >
      Skip to content
    </a>
  );
}

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const links = [
    ["/explore", "001_Field"],
    ["/playbook", "002_Playbook"],
    ["/shortlist", "003_Shortlist"],
    ["/insights", "004_Insights"],
    ["/about", "005_About"],
    ["/faq", "006_FAQ"],
    ["/terms", "007_Terms"],
  ];
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <div className={`mobile-menu ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="flex items-center justify-between p-5">
        <span className="font-display text-lg font-black text-white">TED<span className="text-[#eb0028]">x</span> BIT</span>
        <button onClick={onClose} className="text-white/70" aria-label="Close menu">✕</button>
      </div>
      <nav className="flex flex-col gap-2 px-5">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={onClose} className="py-3 text-white/85 hover:text-white border-b border-white/10">{label}</a>
        ))}
      </nav>
    </div>
  );
}

export function CaptureUtm() {
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = {};
      ["utm_source", "utm_medium", "utm_campaign"].forEach((k) => {
        const v = sp.get(k);
        if (v) utm[k] = v;
      });
      if (Object.keys(utm).length) {
        const prev = JSON.parse(localStorage.getItem("txj-utm") || "{}");
        localStorage.setItem("txj-utm", JSON.stringify({ ...prev, ...utm, t: Date.now() }));
      }
    } catch { /* ignore */ }
  }, []);
  return null;
}
