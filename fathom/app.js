(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');

  const config = window.FATHOM_CONFIG || {
    contactEmail: 'fathom@imprio.org',
    indicativePriceINR: 1500
  };
  const email = config.contactEmail;
  const price = Number(config.indicativePriceINR).toLocaleString('en-IN');

  document.querySelectorAll('[data-email]').forEach((link) => {
    link.textContent = email;
    if (link instanceof HTMLAnchorElement) link.href = `mailto:${email}`;
  });
  document.querySelectorAll('[data-price]').forEach((node) => {
    node.textContent = `₹${price}`;
  });
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const closeMenu = (restoreFocus = false) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
    if (restoreFocus) toggle.focus();
  };

  toggle?.addEventListener('click', () => {
    if (!nav) return;
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
    if (open) nav.querySelector('a')?.focus();
  });
  nav?.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  document.addEventListener('click', (event) => {
    if (nav && toggle && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = Array.from(document.querySelectorAll('[data-progress]'));
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const processSteps = Array.from(document.querySelectorAll('.process-steps li'));
  const updateProgress = () => {
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    chapters.forEach((chapter) => {
      const rect = chapter.getBoundingClientRect();
      const progress = clamp((viewport - rect.top) / (viewport + rect.height));
      chapter.style.setProperty('--scene-progress', progress.toFixed(4));
      chapter.style.setProperty('--scene-progress-pct', `${(progress * 100).toFixed(2)}%`);
      chapter.style.setProperty('--scene-lift', `${((1 - progress) * 18).toFixed(1)}px`);
      chapter.style.setProperty('--scene-tilt', `${((1 - progress) * -2).toFixed(2)}deg`);
      chapter.style.setProperty('--frame-scale', (0.72 + progress * 0.28).toFixed(4));
      chapter.style.setProperty('--image-scale', (1.04 - progress * 0.035).toFixed(4));
      chapter.style.setProperty('--crop-shift', `${((1 - progress) * 20).toFixed(1)}px`);
      chapter.style.setProperty('--focus-scale', (0.94 + progress * 0.06).toFixed(4));
      chapter.style.setProperty('--portrait-shift', `${((1 - progress) * 14).toFixed(1)}px`);
      chapter.style.setProperty('--portrait-tilt', `${((1 - progress) * 2).toFixed(2)}deg`);
      chapter.style.setProperty('--wave-progress', (0.24 + progress * 0.76).toFixed(4));
      chapter.style.setProperty('--playhead-x', `${9 + progress * 82}%`);
      chapter.style.setProperty('--marker-x', `${14 + progress * 66}%`);

      if (chapter.dataset.progress === 'process' && processSteps.length) {
        const stepProgress = `${(progress * 100).toFixed(1)}%`;
        chapter.style.setProperty('--step-progress', stepProgress);
        const activeIndex = Math.min(processSteps.length - 1, Math.floor(progress * processSteps.length));
        processSteps.forEach((step, index) => step.classList.toggle('is-active', index <= activeIndex));
      }
    });
  };

  let framePending = false;
  const requestProgressUpdate = () => {
    if (reducedMotion.matches || framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      updateProgress();
      framePending = false;
    });
  };

  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-in-view');
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    chapters.forEach((chapter) => revealObserver.observe(chapter));
    updateProgress();
    window.addEventListener('scroll', requestProgressUpdate, { passive: true });
    window.addEventListener('resize', requestProgressUpdate, { passive: true });
    window.addEventListener('orientationchange', requestProgressUpdate, { passive: true });
    document.fonts?.ready.then(requestProgressUpdate);
  } else {
    chapters.forEach((chapter) => chapter.style.setProperty('--step-progress', '100%'));
  }

  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) {
      document.documentElement.classList.remove('motion-ready');
      chapters.forEach((chapter) => {
        chapter.classList.add('is-in-view');
        chapter.style.setProperty('--scene-progress', '1');
        chapter.style.setProperty('--scene-progress-pct', '100%');
        chapter.style.setProperty('--scene-lift', '0px');
        chapter.style.setProperty('--scene-tilt', '0deg');
        chapter.style.setProperty('--frame-scale', '1');
        chapter.style.setProperty('--image-scale', '1');
        chapter.style.setProperty('--crop-shift', '0px');
        chapter.style.setProperty('--focus-scale', '1');
        chapter.style.setProperty('--portrait-shift', '0px');
        chapter.style.setProperty('--portrait-tilt', '0deg');
        chapter.style.setProperty('--playhead-x', '91%');
        chapter.style.setProperty('--marker-x', '80%');
        chapter.style.setProperty('--wave-progress', '1');
        chapter.style.setProperty('--step-progress', '100%');
      });
      window.removeEventListener('scroll', requestProgressUpdate);
    }
  });

  document.querySelectorAll('[data-enquiry-format]').forEach((link) => {
    link.addEventListener('click', () => {
      const format = document.querySelector('#format');
      if (format) format.value = link.dataset.enquiryFormat || '';
    });
  });

  const form = document.querySelector('#contact-form');
  const status = document.querySelector('.form-status');
  const copyAddress = document.querySelector('[data-copy-address]');
  const copyDraft = document.querySelector('[data-copy-draft]');
  const clean = (value) => String(value || '').trim();
  const draftFromForm = () => {
    const data = new FormData(form);
    const values = [
      `Name: ${clean(data.get('name'))}`,
      `Project description: ${clean(data.get('project'))}`,
      `Channel / social URL: ${clean(data.get('channel')) || 'Not provided'}`,
      `Format: ${clean(data.get('format')) || 'Not specified'}`,
      `Approximate duration: ${clean(data.get('duration')) || 'Not specified'}`,
      `Expected timing: ${clean(data.get('turnaround')) || 'Not specified'}`,
      `Budget (optional): ${clean(data.get('budget')) || 'Not provided'}`,
      `Reference links: ${clean(data.get('references')) || 'None provided'}`
    ];
    const subject = 'Video editing enquiry — Fathom Studio';
    const body = [
      'Hi Fathom,',
      "I'm interested in discussing a video editing project.",
      ...values,
      '',
      'Looking forward to discussing the project.'
    ].join('\n\n');
    return { subject, body, href: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
  };

  const showStatus = (message) => {
    if (status) status.textContent = message;
  };
  const showManualCopy = (value) => {
    let field = document.querySelector('.manual-copy');
    if (!field) {
      field = document.createElement('textarea');
      field.className = 'manual-copy';
      field.setAttribute('aria-label', 'Select and copy the enquiry text');
      field.setAttribute('readonly', '');
      status?.insertAdjacentElement('afterend', field);
    }
    field.value = value;
    field.hidden = false;
    field.focus();
    field.select();
    field.setSelectionRange(0, value.length);
    return field;
  };
  const copyText = async (value) => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (_) {
        // Continue to the selected-text fallback when clipboard access is denied.
      }
    }
    try {
      const temporary = document.createElement('textarea');
      temporary.value = value;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.left = '-10000px';
      document.body.append(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      return copied;
    } catch (_) {
      return false;
    }
  };
  const requireValidForm = () => {
    if (!form?.reportValidity()) return false;
    return true;
  };

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!requireValidForm()) return;
    const draft = draftFromForm();
    const mailLink = document.createElement('a');
    mailLink.href = draft.href;
    mailLink.setAttribute('aria-hidden', 'true');
    mailLink.tabIndex = -1;
    mailLink.style.position = 'fixed';
    mailLink.style.left = '-10000px';
    document.body.append(mailLink);
    mailLink.click();
    mailLink.remove();
    showStatus('If your email app opened, review and send the draft. If it did not, choose “Copy the draft instead.”');
  });

  copyDraft?.addEventListener('click', async () => {
    if (!requireValidForm()) return;
    const draft = draftFromForm();
    const content = `To: ${email}\nSubject: ${draft.subject}\n\n${draft.body}`;
    const copied = await copyText(content);
    if (copied) {
      showStatus('Draft copied. Paste it into an email and send it when you are ready.');
      return;
    }
    showManualCopy(content);
    showStatus('Clipboard access is unavailable. The draft is selected below; copy it, then paste it into an email.');
  });

  copyAddress?.addEventListener('click', async () => {
    const copied = await copyText(email);
    if (copied) {
      showStatus('Email address copied.');
      return;
    }
    showManualCopy(email);
    showStatus('Clipboard access is unavailable. The address is selected below; copy it to your email app.');
  });
})();
