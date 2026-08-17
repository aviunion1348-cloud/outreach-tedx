import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions · TEDx BIT Jaipur Outreach",
  description: "Terms and conditions for the TEDx BIT Jaipur speaker outreach platform.",
};

const SECTIONS: { h: string; p: string }[] = [
  {
    h: "1. Purpose of this platform",
    p: "This is an internal outreach tool for the TEDx organizing team at Birla Institute of Technology, Mesra, Jaipur Campus. It is designed to help shortlist, compare, and contact speaker candidates for TEDx events.",
  },
  {
    h: "2. Data & accuracy",
    p: "Speaker profiles are curated from public sources and clearly marked with a verified source where applicable. Synthetic demo profiles, where present, are labelled as such. No email addresses are exposed in full; all contact handles are masked or point to public profiles.",
  },
  {
    h: "3. Use & limitations",
    p: "This tool is for event-organizing purposes. You may not republish, sell, or misuse the dataset. We do not guarantee availability, interest, or confirmation from any candidate, and shortlisting does not create a booking.",
  },
  {
    h: "4. Budget & bookings",
    p: "The ₹5,000 playbook is a planning guide, not a guarantee of costs. Actual honoraria, travel, and logistics are agreed directly with each speaker. Any figures shown are estimates.",
  },
  {
    h: "5. Intellectual property",
    p: "The design, code, and structure of this platform belong to the TEDx BIT Jaipur team. Speaker bios and prior work belong to their respective individuals and are referenced for outreach only.",
  },
  {
    h: "6. Liability",
    p: "This platform is provided as-is. The organizing team is not liable for outcomes of outreach, scheduling changes, or content presented by external speakers. Use at your own discretion.",
  },
  {
    h: "7. Privacy",
    p: "We minimise data collection. Shortlist and preference data are stored locally in your browser. We do not sell or share personal information. Contact details shown are masked by default.",
  },
  {
    h: "8. Changes",
    p: "We may update these terms as the platform evolves. Continued use after changes constitutes acceptance. For questions, contact the TEDx BIT Jaipur outreach team.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-16">
      <div className="label-cap mb-2 text-[#ff6b81]">LEGAL</div>
      <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Terms &amp; Conditions</h1>
      <p className="mt-2 text-white/60">Effective for the current outreach season. Read before using the platform.</p>

      <div className="mt-8 space-y-5">
        {SECTIONS.map((s) => (
          <div key={s.h} className="glass p-5">
            <h2 className="font-display text-lg font-semibold text-white">{s.h}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{s.p}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex gap-3">
        <Link href="/" className="btn btn-ghost">Back to home</Link>
        <Link href="/faq" className="btn btn-primary">Read the FAQ</Link>
      </div>
    </div>
  );
}
