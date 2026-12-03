import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { creators } from '@/lib/content/creators';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-24 size-[36rem] rounded-full bg-primary/8 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-14 lg:py-24">
        <div className="animate-rise">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-coral)]">Technology brands. Relevant creators.</p>
          <h1 className="mt-5 max-w-2xl text-balance font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl lg:text-[4.5rem]">Good products deserve a <span className="italic text-[var(--primary)]">human voice.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">We connect technology, AI, and software brands with creators who can make their products make sense. From the first shortlist to the final deliverable, IMPRIO brings the collaboration together.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#creators" className="action-link rounded-lg bg-primary px-6 py-3.5 font-medium text-primary-foreground">Explore creators <ArrowRight className="size-4" /></Link>
            <Link href="#enquiry" className="action-link rounded-lg border border-border px-6 py-3.5 font-medium hover:bg-secondary">Discuss a campaign <ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border pt-6">
            <div className="flex shrink-0 -space-x-3">
              {creators.map((creator) => <Link key={creator.slug} href={`/creators/${creator.slug}`} className="rounded-full focus-visible-ring" aria-label={`Explore ${creator.name}`}><Image src={creator.image} alt="" width={48} height={48} className="size-11 rounded-full border-[3px] border-background object-cover" /></Link>)}
            </div>
            <p className="max-w-56 text-sm text-muted-foreground">Meet the people behind the content.</p>
          </div>
        </div>
        <div className="animate-rise stagger-2">
          <Link href="/creators/coding-with-sagar" className="interactive-card group block overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/10">
            <div className="relative aspect-video overflow-hidden bg-secondary">
              <Image src="/work/mirai.jpg" alt="Coding With Sagar’s project-led Python video for Mirai" fill sizes="(min-width: 1024px) 50vw, 100vw" priority className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-black"><Play className="size-3" /> Real projects. Real product stories.</span>
            </div>
            <div className="flex items-center gap-3 p-5">
              <Image src="/creators/coding-with-sagar.jpg" alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
              <div className="flex-1"><p className="font-semibold">Coding With Sagar</p><p className="text-xs text-muted-foreground">Coding · AI · Developer tools</p></div>
              <ArrowUpRight className="size-5 text-[var(--primary)]" />
            </div>
          </Link>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {[{ slug: 'punit-chawla', image: 'design', name: 'Punit Chawla', topic: 'Design & creative tools' }, { slug: 'techvishal-vsb', image: 'tech', name: 'TechVishal VSB', topic: 'Consumer technology' }].map((item) => (
              <Link key={item.slug} href={`/creators/${item.slug}`} className="interactive-card group overflow-hidden rounded-xl border border-border bg-card">
                <div className="relative aspect-[16/9] overflow-hidden bg-secondary"><Image src={`/work/${item.image}.jpg`} alt={`${item.name} video example`} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" /></div>
                <div className="p-3 sm:p-4"><p className="text-sm font-semibold">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.topic}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
