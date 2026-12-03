import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Plus } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { FinalCta } from '@/components/sections/final-cta';
import { SiteFooter } from '@/components/layout/site-footer';
import { creators, getCreator } from '@/lib/content/creators';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return creators.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const creator = getCreator(slug);
  if (!creator) return { title: 'Creator not found — IMPRIO', robots: { index: false, follow: false } };
  return {
    title: `${creator.name} — Creator Profile | IMPRIO`,
    description: `${creator.name}: ${creator.tagline} Explore channels, selected work and collaboration formats.`,
    alternates: { canonical: `/creators/${creator.slug}` },
    robots: { index: false, follow: false },
  };
}

export default async function CreatorPage({ params }: Props) {
  const { slug } = await params;
  const creator = getCreator(slug);
  if (!creator) notFound();

  const enquiryHref = '#enquiry';
  const sections = [
    { label: 'Audience', href: '#creator-channels' },
    { label: 'Selected work', href: '#creator-work' },
    { label: 'Brand experience', href: '#creator-experience' },
    ...(creator.campaignHighlights ? [{ label: 'Results', href: '#creator-campaigns' }] : []),
    { label: 'Campaign ideas', href: '#creator-ideas' },
    { label: 'Pricing', href: '#creator-rates' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <a href="#main" className="skip-link">Skip to main content</a>
      <SiteHeader enquiryHref="#enquiry" />
      <main id="main" className="creator-profile">
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-7xl px-6 py-12 md:px-8 md:py-20 2xl:py-24">
            <Link href="/#creators" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" /> All creators
            </Link>
            <div className="mt-9 grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">Creator profile · {creator.niche}</p>
                <h1 className="mt-4 text-balance">{creator.name}</h1>
                <p className="mt-5 max-w-2xl font-serif text-xl leading-snug text-foreground md:text-2xl">{creator.tagline}</p>
                <p className="mt-5 max-w-2xl text-base text-muted-foreground">{creator.summary}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={enquiryHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    Discuss a collaboration <ArrowRight className="size-4" />
                  </a>
                  <a href={creator.socials[0].href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-secondary">
                    Visit channel <ArrowUpRight className="size-4" />
                  </a>
                </div>
                <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5">
                  {creator.socials.filter((social) => social.audience).map((social) => (
                    <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="action-link flex-col items-start gap-0.5">
                      <span className="text-sm font-semibold">{social.audience}</span>
                      <span className="text-xs text-muted-foreground">{social.label}</span>
                    </a>
                  ))}
                </div>
                <p className="mt-5 text-xs text-muted-foreground">{creator.audienceNote}.{creator.socials.some((social) => social.audience) && ' Audience figures change over time.'}</p>
                {creator.audienceSource && <a href={creator.audienceSource.href} target="_blank" rel="noopener noreferrer" className="action-link mt-1 text-xs text-muted-foreground underline underline-offset-4">{creator.audienceSource.label}<ArrowUpRight className="size-3" /></a>}
              </div>
              <div className="mx-auto w-full max-w-md">
                <div className="overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-xl shadow-black/10">
                  <Image src={creator.image} alt={`Portrait used on ${creator.name}'s YouTube channel`} width={900} height={900} priority className="aspect-square w-full rounded-2xl object-cover" />
                  <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Primary channel</p>
                      <p className="mt-1 text-lg font-semibold">{creator.primaryAudience}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">YouTube</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <nav aria-label="Creator profile sections" className="sticky top-[var(--site-header-height,5rem)] z-40 border-b border-border bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-6 py-2 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sections.map((section) => <a key={section.href} href={section.href} className="action-link shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground hover:text-foreground sm:text-sm">{section.label}</a>)}
            <a href="#enquiry" className="action-link ml-auto shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">Enquire <ArrowUpRight className="size-3" /></a>
          </div>
        </nav>

        <section aria-labelledby="creator-fit" className="border-b border-border">
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">The creator and the content</p>
              <h2 id="creator-fit" className="mt-3 text-balance">Where a product fits naturally.</h2>
              <p className="mt-5 max-w-xl text-muted-foreground">{creator.brandFit}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {creator.topics.map((topic, index) => (
                <div key={topic} className="rounded-xl border border-border bg-card p-5">
                  <span className="text-xs font-semibold text-[var(--accent-coral)]">0{index + 1}</span>
                  <h3 className="mt-3 font-sans text-lg font-semibold">{topic}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="creator-channels" className="border-b border-border bg-secondary/20">
          <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Across the channels</p>
            <h2 id="creator-channels" className="mt-3">Explore the audience and the work.</h2>
            {creator.channelStats && <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">{creator.channelStats.map((stat) => <div key={stat.label}><dt className="text-xs text-muted-foreground">{stat.label}</dt><dd className="mt-1 text-lg font-semibold">{stat.value}</dd></div>)}</dl>}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {creator.socials.map((social) => (
                <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" className="interactive-card group flex min-h-40 flex-col justify-between rounded-xl border border-border bg-card p-5 hover:border-primary/60">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-semibold">{social.label}</span>
                    <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <span className="mt-6 font-serif text-2xl text-foreground">{social.audience ?? 'Explore profile'}</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">{creator.audienceNote}.{creator.socials.some((social) => social.audience) && ' Platform followers are not unique people.'}</p>
          </div>
        </section>

        <section aria-labelledby="creator-work" className="border-b border-border">
          <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">See the work</p>
            <h2 id="creator-work" className="mt-3">Content speaks for itself.</h2>
            <div className={`mt-8 grid gap-5 ${creator.examples.length % 2 === 0 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              {creator.examples.map((example) => (
                <a key={example.href} href={example.href} target="_blank" rel="noopener noreferrer" className="interactive-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="relative aspect-video overflow-hidden bg-secondary">
                    <Image src={example.thumbnail} alt={example.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    <span className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-black/70 text-white"><Play className="size-4" /></span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-coral)]">{example.kind}</span>
                    <h3 className="mt-4 text-2xl">{example.title}</h3>
                    <p className="mt-3 flex-1 text-sm text-muted-foreground">{example.note}</p>
                    <span className="action-link mt-5 text-sm font-semibold">Watch on YouTube <ArrowUpRight className="size-4" /></span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="creator-experience" className="border-b border-border bg-secondary/20">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Product experience</p>
              <h2 id="creator-experience" className="mt-3">Selected brand and product work.</h2>
            </div>
            <div>
              {creator.brandPartners && (
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {creator.brandPartners.map((brand) => (
                    <a key={brand.name} href={brand.href} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-4 py-5 hover:border-primary/60" aria-label={`View ${brand.name} campaign`}>
                      <div className="flex size-16 items-center justify-center rounded-lg bg-white p-2">
                        <Image src={brand.logo} alt={`${brand.name} logo`} width={64} height={64} className="max-h-12 w-full object-contain" />
                      </div>
                      <span className="text-sm font-semibold group-hover:text-primary">{brand.name}</span>
                    </a>
                  ))}
                </div>
              )}
              <p className="text-muted-foreground">{creator.experience}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {creator.experienceLinks.map((example) => (
                  <a key={example.href} href={example.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium hover:border-primary/60">
                    {example.label}<ArrowUpRight className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {creator.campaignHighlights && (
          <section aria-labelledby="creator-campaigns" className="border-b border-border">
            <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Campaign highlights</p>
              <h2 id="creator-campaigns" className="mt-3">Practical content. Reported results.</h2>
              <div className={`mt-8 grid gap-4 ${creator.campaignHighlights.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                {creator.campaignHighlights.map((campaign) => (
                  <a key={campaign.brand} href={campaign.href} target="_blank" rel="noopener noreferrer" className="interactive-card group flex h-full flex-col rounded-xl border border-border bg-card p-6 hover:border-primary/60">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {creator.brandPartners?.find((brand) => brand.name === campaign.brand) && (
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white p-2">
                            <Image src={creator.brandPartners.find((brand) => brand.name === campaign.brand)!.logo} alt="" width={40} height={40} className="max-h-8 w-full object-contain" />
                          </span>
                        )}
                        <h3 className="font-sans text-lg font-semibold">{campaign.brand}</h3>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <p className="mt-6 font-serif text-2xl leading-snug text-foreground">{campaign.result}</p>
                    <p className="mt-3 flex-1 text-sm text-muted-foreground">{campaign.context}</p>
                    <span className="mt-6 text-sm font-semibold text-primary">View campaign ↗</span>
                  </a>
                ))}
              </div>
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                {creator.campaignNote ?? <>Results reported by {creator.name}{creator.campaignSource && <> in their{' '}<a href={creator.campaignSource} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">media kit</a></>}. Individual campaign results vary.</>}
              </p>
            </div>
          </section>
        )}

        <section aria-labelledby="creator-ideas" className="border-b border-border bg-primary/5">
          <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">Campaign ideas</p>
              <h2 id="creator-ideas" className="mt-3">Give your product a useful role.</h2>
              <p className="mt-5 text-muted-foreground">A few directions to discuss with {creator.name}. The final concept, format, and deliverables are agreed around your brief.</p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {creator.contentAngles.map((angle, index) => (
                <article key={angle.title} className="rounded-xl border border-border bg-card p-6 md:p-7">
                  <span className="font-mono text-xs text-[var(--accent-coral)]">0{index + 1} / Potential direction</span>
                  <h3 className="mt-5 text-2xl">{angle.title}</h3>
                  <p className="mt-4 text-sm text-muted-foreground">{angle.description}</p>
                </article>
              ))}
            </div>
            <a href="#enquiry" className="action-link mt-6 text-sm font-semibold">Discuss your product <ArrowRight className="size-4" /></a>
          </div>
        </section>

        <section aria-labelledby="creator-rates" className="border-b border-border">
          <div className="mx-auto w-full max-w-7xl px-6 py-14 md:px-8 md:py-20">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Collaboration formats</p>
              <h2 id="creator-rates" className="mt-3">Indicative creator rates.</h2>
              <p className="mt-4 text-muted-foreground">Choose a format that gives the product a useful place in the creator’s content. Final scope and commercial terms are confirmed for each brief.</p>
            </div>
            <div className="mt-8 grid gap-3 md:grid-cols-2">
              {creator.rates.map((rate) => (
                <div key={`${rate.platform}-${rate.format}`} className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row md:p-6">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-coral)]">{rate.platform}</p>
                    <h3 className="mt-2 font-sans text-lg font-semibold">{rate.format}</h3>
                    {rate.detail && <p className="mt-2 text-sm text-muted-foreground">{rate.detail}</p>}
                  </div>
                  <p className="shrink-0 font-semibold text-foreground">{rate.price}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted-foreground">{creator.rateNote}</p>
            {creator.collaborationNote && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">{creator.collaborationNote}</p>}
          </div>
        </section>

        <section aria-labelledby="creator-planning" className="border-b border-border">
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">Before you book</p>
              <h2 id="creator-planning" className="mt-3">A clear brief makes a better start.</h2>
              <p className="mt-5 text-muted-foreground">We use your enquiry to discuss suitability and agree the commercial details before a booking is confirmed.</p>
              <ol className="mt-7 space-y-5">
                {['Share your product, audience, and objective.', 'Discuss creator fit, format, and commercial scope.', 'Confirm availability, approvals, and delivery details.'].map((step, index) => <li key={step} className="flex gap-3 text-sm"><span className="font-mono text-[var(--accent-coral)]">0{index + 1}</span>{step}</li>)}
              </ol>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {[
                { question: 'What should I include in my enquiry?', answer: `Share your product link, target audience, campaign objective, preferred format, budget, and any launch dates. Mention what you would like ${creator.name} to demonstrate or explain.` },
                { question: 'What do the listed rates cover?', answer: 'The rates indicate the listed formats. Video length, placements, links, revisions, production timing, taxes, exclusivity, and usage are confirmed in the final scope. Extra usage or deliverables may need a separate quote.' },
                { question: 'Can we use the content in our own marketing?', answer: 'Include the intended platforms, duration, paid advertising, and editing needs in your brief. Usage rights need to be agreed for the booking; do not assume the content fee includes them.' },
                { question: 'Is a placement confirmed when I send an enquiry?', answer: 'An enquiry starts the conversation. Creator fit, availability, deliverables, and commercial terms must be agreed before a placement is confirmed.' },
              ].map((item) => (
                <details key={item.question} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold [&::-webkit-details-marker]:hidden">{item.question}<Plus className="size-4 shrink-0 transition-transform group-open:rotate-45" /></summary>
                  <p className="mt-3 max-w-2xl pr-5 text-sm text-muted-foreground">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <FinalCta creatorName={creator.name} />
      </main>
      <SiteFooter />
    </div>
  );
}
