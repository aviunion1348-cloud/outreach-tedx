import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ · TEDx BIT Jaipur Outreach",
  description: "Frequently asked questions about the TEDx BIT Jaipur speaker outreach engine.",
};

const FAQS: { q: string; a: string }[] = [
  {
    q: "Are the speakers on this platform real?",
    a: "Yes. The dataset is curated from real, publicly-visible professionals with prior speaking or public work, and each profile is marked with a verified source. No fabricated identities are presented as real.",
  },
  {
    q: "How is each speaker's rating (overall fit) calculated?",
    a: "Every rating is computed from a weighted formula: 22% relevance, 18% feasibility, 14% novelty, 12% reach, 14% reliability, 12% cost efficiency, and 8% diversity. Each speaker's score is derived from their own experience, focus areas, distance, reach, and cost, so no two people share a flat default.",
  },
  {
    q: "Why is the travel distance and feasibility important?",
    a: "Because every candidate should actually be able to appear. We model distance from the BIT Jaipur campus and classify feasibility as walk-in, same-day, day-trip, overnight, or virtual-only, so you never shortlist someone who cannot realistically come.",
  },
  {
    q: "What does the personalized invite letter include?",
    a: "Each letter is built from the speaker's real prior work, a travel truth from our distance model, a warm intro, and a P.S. It never quotes money or fabricates follower counts, and it is ready to copy, export as PDF, or send.",
  },
  {
    q: "How do the ₹5,000 playbook and shortlist help me decide?",
    a: "The playbook allocates a zero-waste budget across honoraria, travel, hospitality, production, and contingency. The shortlist tracks queued versus confirmed speakers with budget and diversity meters, plus CSV and letters export, so the final lineup is easy to compare and lock in.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-16">
      <div className="label-cap mb-2 text-[#ff6b81]">FAQ</div>
      <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Frequently asked questions</h1>
      <p className="mt-2 text-white/60">Everything about how the outreach engine works and how to use it.</p>

      <div className="mt-8 space-y-3">
        {FAQS.map((f, i) => (
          <details key={f.q} className="glass group">
            <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-white/90">
              <span className="font-medium">{f.q}</span>
              <span className="text-[#ff6b81] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-5 pb-4 text-sm leading-relaxed text-white/70">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex gap-3">
        <Link href="/explore" className="btn btn-primary">Explore the field</Link>
        <Link href="/terms" className="btn btn-ghost">Terms &amp; Conditions</Link>
      </div>
    </div>
  );
}
