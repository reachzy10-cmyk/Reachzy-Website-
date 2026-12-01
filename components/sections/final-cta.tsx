'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';

export function FinalCta({ creatorName }: { creatorName?: string }) {
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');

  const prepareEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const brand = String(fields.get('brand') ?? '').trim();
    const email = String(fields.get('email') ?? '').trim();
    const product = String(fields.get('product') ?? '').trim();
    const budget = String(fields.get('budget') ?? 'To discuss');
    const body = `Hi IMPRIO,\n\nI'd like to discuss a creator campaign.\n\n${creatorName ? `Preferred creator: ${creatorName}\n` : ''}Brand: ${brand}\nWork email: ${email}\nProduct and campaign goal: ${product}\nBudget: ${budget}\n\nPlease share the next steps.`;
    setDraft(body);
    setCopied(false);
    setStatus('Your draft is ready. Send it from your email app, or copy the brief below.');
    window.location.href = `mailto:partnerships@imprio.org?subject=${encodeURIComponent(`Campaign enquiry: ${creatorName ? `${creatorName} — ` : ''}${brand}`)}&body=${encodeURIComponent(body)}`;
  };

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setStatus('Brief copied. Paste it into an email to partnerships@imprio.org.');
    } catch {
      setStatus('Select and copy the draft below, then email it to partnerships@imprio.org.');
    }
  };

  const fieldClass = 'mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20';

  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-24 bg-secondary/20">
      <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-6 py-14 md:px-8 md:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-coral)]">{creatorName ? `Discuss a collaboration with ${creatorName}` : 'Let’s start with your product'}</p>
          <h2 id="enquiry-title" className="mt-4 max-w-lg text-balance">{creatorName ? 'Bring your product into the conversation.' : 'A few details. A better first conversation.'}</h2>
          <p className="mt-5 max-w-lg text-muted-foreground">{creatorName ? `Share your product, audience, and campaign goal. Your enquiry will include ${creatorName} so we can discuss the right format and scope.` : 'Tell us what you’re building and who you want to reach. We’ll use your brief to discuss creator fit, formats, and next steps.'}</p>
          <a href="mailto:partnerships@imprio.org" className="action-link mt-7 break-all text-sm font-semibold"><Mail className="size-4 shrink-0" /> partnerships@imprio.org</a>
          <p className="mt-3 text-xs text-muted-foreground">Prefer a direct email? You can start there too.</p>
        </div>
        <form onSubmit={prepareEmail} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium" htmlFor="enquiry-brand">Brand name<input id="enquiry-brand" name="brand" autoComplete="organization" required maxLength={120} placeholder="Your company" className={fieldClass} /></label>
            <label className="text-sm font-medium" htmlFor="enquiry-email">Work email<input id="enquiry-email" name="email" type="email" autoComplete="email" required maxLength={160} placeholder="you@company.com" className={fieldClass} /></label>
          </div>
          <label className="mt-5 block text-sm font-medium" htmlFor="enquiry-product">Product & campaign goal<textarea id="enquiry-product" name="product" required maxLength={1200} rows={4} placeholder="What does your product do, and what would you like the campaign to achieve?" className={`${fieldClass} resize-y`} /></label>
          <label className="mt-5 block text-sm font-medium" htmlFor="enquiry-budget">Campaign budget<select id="enquiry-budget" name="budget" defaultValue="To discuss" className={fieldClass}>
            <option>To discuss</option>
            <option>Under ₹50,000</option>
            <option>₹50,000–₹1,50,000</option>
            <option>₹1,50,000–₹5,00,000</option>
            <option>₹5,00,000+</option>
          </select></label>
          <button type="submit" className="action-link mt-6 w-full justify-center rounded-lg bg-primary px-5 py-3.5 font-semibold text-primary-foreground">Prepare enquiry email <ArrowUpRight className="size-4" /></button>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Opens your email app with a filled-in draft. You review and send it.</p>
          <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">{status}</p>
          {draft && <div className="mt-4 border-t border-border pt-4"><label htmlFor="enquiry-draft" className="text-xs font-semibold uppercase tracking-wider">Your email draft</label><textarea id="enquiry-draft" value={draft} readOnly rows={8} className={`${fieldClass} resize-y`} /><button type="button" onClick={copyBrief} className="action-link mt-3 text-sm font-semibold">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? 'Brief copied' : 'Copy brief'}</button></div>}
        </form>
      </div>
    </section>
  );
}
