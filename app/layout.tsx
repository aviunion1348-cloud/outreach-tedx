import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Chrome } from "@/components/chrome/Chrome";

const serif = localFont({
  src: [
    { path: "../public/fonts/instrumentserif-400.woff2", weight: "400" },
    { path: "../public/fonts/instrumentserif-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});

const barlow = localFont({
  src: [
    { path: "../public/fonts/barlow-300.woff2", weight: "300" },
    { path: "../public/fonts/barlow-400.woff2", weight: "400" },
    { path: "../public/fonts/barlow-500.woff2", weight: "500" },
    { path: "../public/fonts/barlow-600.woff2", weight: "600" },
    { path: "../public/fonts/barlow-700.woff2", weight: "700" },
  ],
  variable: "--font-body",
  display: "swap",
});

const jbm = localFont({
  src: [
    { path: "../public/fonts/JetBrainsMono-400.woff2", weight: "400" },
    { path: "../public/fonts/JetBrainsMono-500.woff2", weight: "500" },
  ],
  variable: "--font-mono",
  display: "swap",
});

// One distinct display face per section (002..007) - deliberately not the
// typefaces AI tools reach for by default.
const secPlaybook = localFont({ src: [{ path: "../public/fonts/chakrapetch-600.woff2", weight: "600" }], variable: "--font-sec-playbook", display: "swap" });
const secShortlist = localFont({ src: [{ path: "../public/fonts/unicaone-400.woff2", weight: "400" }], variable: "--font-sec-shortlist", display: "swap" });
const secInsights = localFont({ src: [{ path: "../public/fonts/syne-700.woff2", weight: "700" }], variable: "--font-sec-insights", display: "swap" });
const secAbout = localFont({ src: [{ path: "../public/fonts/bodonimoda-700.woff2", weight: "700" }], variable: "--font-sec-about", display: "swap" });
const secFaq = localFont({ src: [{ path: "../public/fonts/familjengrotesk-600.woff2", weight: "600" }], variable: "--font-sec-faq", display: "swap" });
const secTerms = localFont({ src: [{ path: "../public/fonts/spectral-500.woff2", weight: "500" }], variable: "--font-sec-terms", display: "swap" });

export const metadata: Metadata = {
  title: "TEDx BIT Jaipur — Outreach Engine",
  description:
    "500 travel-feasible speaker candidates for TEDx BIT Jaipur. Warp search, one-click invites, and a ₹5,000 zero-waste outreach playbook.",
  openGraph: {
    title: "TEDx BIT Jaipur — Outreach Engine",
    description: "Speaker intelligence for TEDx BIT Jaipur. Type an idea, get a stage.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TEDx BIT Jaipur — Outreach Engine",
    description: "Speaker intelligence for TEDx BIT Jaipur.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${barlow.variable} ${jbm.variable} ${secPlaybook.variable} ${secShortlist.variable} ${secInsights.variable} ${secAbout.variable} ${secFaq.variable} ${secTerms.variable}`}>
      <body>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
