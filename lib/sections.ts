// Section registry — one identity per route.
// The home entry page and 001_FIELD (/explore) are DELIBERATELY excluded: they
// keep the original robot / cinematic treatment exactly as designed.

export type SectionId = "playbook" | "shortlist" | "insights" | "about" | "faq" | "terms";

export type SectionDef = {
  id: SectionId;
  code: string;          // 002..007
  path: string;
  label: string;
  video: string;         // procedural mp4 loop
  audio: string;         // ambient loop, distinct per section
  accent: string;        // section hue
  accentSoft: string;
  fontVar: string;       // distinct display face per section
  scene: "assembly" | "reactor" | "telemetry" | "orbital" | "circuit" | "vault";
  /** live interactive layer tuning */
  fx: { density: number; reach: number; speed: number };
};

export const SECTIONS: SectionDef[] = [
  {
    id: "playbook", code: "002", path: "/playbook", label: "PLAYBOOK",
    video: "/video/playbook.mp4", audio: "/audio/playbook.mp3",
    accent: "#ffa82e", accentSoft: "#ffd08a",
    fontVar: "var(--font-sec-playbook)", scene: "assembly",
    fx: { density: 34, reach: 170, speed: 1.0 },
  },
  {
    id: "shortlist", code: "003", path: "/shortlist", label: "SHORTLIST",
    video: "/video/shortlist.mp4", audio: "/audio/shortlist.mp3",
    accent: "#ff2d55", accentSoft: "#ff7896",
    fontVar: "var(--font-sec-shortlist)", scene: "reactor",
    fx: { density: 42, reach: 210, speed: 1.25 },
  },
  {
    id: "insights", code: "004", path: "/insights", label: "INSIGHTS",
    video: "/video/insights.mp4", audio: "/audio/insights.mp3",
    accent: "#22e0ff", accentSoft: "#9df1ff",
    fontVar: "var(--font-sec-insights)", scene: "telemetry",
    fx: { density: 38, reach: 190, speed: 0.9 },
  },
  {
    id: "about", code: "005", path: "/about", label: "ABOUT",
    video: "/video/about.mp4", audio: "/audio/about.mp3",
    accent: "#8cb9ff", accentSoft: "#cfe0ff",
    fontVar: "var(--font-sec-about)", scene: "orbital",
    fx: { density: 30, reach: 240, speed: 0.6 },
  },
  {
    id: "faq", code: "006", path: "/faq", label: "FAQ",
    video: "/video/faq.mp4", audio: "/audio/faq.mp3",
    accent: "#7cff4f", accentSoft: "#c6ffab",
    fontVar: "var(--font-sec-faq)", scene: "circuit",
    fx: { density: 46, reach: 160, speed: 1.5 },
  },
  {
    id: "terms", code: "007", path: "/terms", label: "TERMS",
    video: "/video/terms.mp4", audio: "/audio/terms.mp3",
    accent: "#a870ff", accentSoft: "#d9bcff",
    fontVar: "var(--font-sec-terms)", scene: "vault",
    fx: { density: 28, reach: 200, speed: 0.8 },
  },
];

const BY_PATH = new Map(SECTIONS.map((s) => [s.path, s]));

/** Returns the section for a pathname, or null for home / 001_FIELD / speaker pages. */
export function sectionFor(pathname: string | null | undefined): SectionDef | null {
  if (!pathname) return null;
  return BY_PATH.get(pathname) ?? null;
}
