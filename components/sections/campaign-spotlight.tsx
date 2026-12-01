import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';

export function CampaignSpotlight() {
  return (
    <section aria-labelledby="spotlight-title" className="border-b border-border">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-16">
        <a href="https://www.youtube.com/watch?v=DWjEqKLDUXQ" target="_blank" rel="noopener noreferrer" className="interactive-card group relative block overflow-hidden rounded-2xl border border-border bg-secondary" aria-label="Watch Sagar’s Mirai campaign on YouTube">
          <Image src="/work/mirai.jpg" alt="Build three Python projects with Coding With Sagar" width={480} height={360} className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"><Play className="size-4" /> Watch the campaign</span>
        </a>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">Creator work spotlight · Mirai</p>
          <h2 id="spotlight-title" className="mt-4 text-balance">A useful project. A reason to take the next step.</h2>
          <p className="mt-5 text-muted-foreground">Sagar brought Mirai into a hands-on Python project video, showing learners what they could build. His media kit reports:</p>
          <div className="mt-6 grid grid-cols-2 gap-5 border-y border-border py-6">
            <div><p className="font-serif text-4xl">2,600+</p><p className="mt-2 text-sm text-muted-foreground">Admission enquiries</p></div>
            <div><p className="font-serif text-4xl">300K+</p><p className="mt-2 text-sm text-muted-foreground">Organic views</p></div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Previous work by the creator, reported in his <a href="https://www.passionfroot.me/coding-with-sagar" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">media kit <ArrowUpRight className="inline size-3" /></a>. This campaign was not managed by IMPRIO. Results vary by campaign.</p>
          <Link href="/creators/coding-with-sagar" className="action-link mt-6 text-sm font-semibold">Explore Sagar’s profile <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>
  );
}
