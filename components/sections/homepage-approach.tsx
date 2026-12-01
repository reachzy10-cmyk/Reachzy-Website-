import Link from 'next/link';
import { ArrowRight, ClipboardCheck, Search, Video } from 'lucide-react';

const steps = [
  { icon: Search, title: 'Find the right people', body: 'We research creators through their content, audience, and relevance to your product.', detail: 'Discovery & creator matching' },
  { icon: ClipboardCheck, title: 'Make the scope clear', body: 'We coordinate formats, pricing, usage rights, and timelines so everyone knows the plan.', detail: 'Negotiation & briefing' },
  { icon: Video, title: 'Bring it to the audience', body: 'We organise communication, approvals, and deliverables, then review the available results.', detail: 'Coordination & reporting' },
];

export function HomepageApproach() {
  return (
    <section aria-labelledby="services-title" className="border-b border-border bg-secondary/20">
      <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">What IMPRIO handles</p><h2 id="services-title" className="mt-4">From the right match to a clear plan.</h2></div>
          <Link href="/for-brands" className="action-link text-sm font-semibold">Explore brand services <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, body, detail }, index) => (
            <article key={title} className="interactive-card rounded-xl border border-border bg-card p-6 md:p-7">
              <div className="flex items-center justify-between"><Icon className="size-6 text-[var(--primary)]" /><span className="font-mono text-xs text-muted-foreground">0{index + 1}</span></div>
              <h3 className="mt-7 text-2xl">{title}</h3><p className="mt-3 text-sm text-muted-foreground">{body}</p><p className="mt-6 border-t border-border pt-4 text-xs font-medium text-[var(--accent-coral)]">{detail}</p>
            </article>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-sm"><p className="text-muted-foreground">Creating content? Explore how we work with you.</p><Link href="/for-creators" className="action-link font-semibold">For creators <ArrowRight className="size-4" /></Link></div>
      </div>
    </section>
  );
}
