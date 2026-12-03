'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clsx } from 'clsx';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'For Brands', href: '/for-brands' },
  { label: 'For Creators', href: '/for-creators' },
  { label: 'Creators', href: '/#creators' },
];

export function SiteHeader({ enquiryHref = '/#enquiry' }: { enquiryHref?: string }) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-md" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }}>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3.5 md:px-8">
        <Link href="/" className="rounded-md focus-visible-ring" onClick={() => setOpen(false)} aria-label="IMPRIO — Home">
          <Image src="/impro-logo.png" alt="IMPRIO" width={2172} height={724} className="h-7 w-auto md:h-8 max-w-[180px]" priority />
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => <Link key={link.label} href={link.href} className={clsx('relative py-2 text-sm font-medium transition-colors', isActive(link.href) ? 'text-foreground after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-primary' : 'text-muted-foreground hover:text-foreground')}>{link.label}</Link>)}
        </nav>
        <div className="hidden md:block"><Button asChild variant="primary" size="md"><Link href={enquiryHref}>Discuss a Campaign</Link></Button></div>
        <button ref={toggleRef} type="button" className="inline-flex items-center justify-center rounded-md p-2 text-foreground focus-visible-ring md:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
      </div>
      {open && (
        <div id="mobile-menu" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background px-6 pb-6 md:hidden">
          <nav aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setOpen(false)} aria-current={isActive(link.href) ? 'page' : undefined} className={clsx('block border-b border-border py-4 text-base font-medium focus-visible-ring', isActive(link.href) ? 'text-foreground' : 'text-muted-foreground')}>
                {link.label}
              </Link>
            ))}
          </nav>
          <Link href={enquiryHref} onClick={() => setOpen(false)} className="action-link mt-5 w-full justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
            Discuss a Campaign
          </Link>
        </div>
      )}
    </header>
  );
}
