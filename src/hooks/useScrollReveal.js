import { useEffect } from 'react';

export function useScrollReveal(deps = []) {
  useEffect(() => {
    const candidates = document.querySelectorAll(
      'section > .container > .section-header, ' +
      'section > .container > .section-title, ' +
      '.process-step-item, .method-card, .testimonial-card, .about-tile, .founder-card, ' +
      '.metrics-bar-container, .contact-card, .footer-cta-card, .service-card, .subservice-card, ' +
      '.phase-block, .daily-op-card, .after-launch-card, .who-we-work-section'
    );

    candidates.forEach(el => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
      }
    });

    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      targets.forEach(el => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.1
    });

    const viewportCutoff = window.innerHeight * 0.95;
    targets.forEach(el => {
      if (el.getBoundingClientRect().top < viewportCutoff) {
        el.classList.add('revealed');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, deps);
}
