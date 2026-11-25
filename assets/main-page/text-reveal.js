(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;

  const text = document.querySelectorAll([
    'main :is(h1, h2, h3, p, figcaption, .read-more, .news-link, .about-title-back)',
    '.site-footer-grid > *',
    '.site-footer .footer-legal',
  ].join(', '));

  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!motion.matches && !target.matches(':focus-within')) {
        target.classList.add('text-reveal-entering');
      }
    }
  });

  // Leave the opening view, including direct links to a section, immediately readable.
  const viewportHeight = document.documentElement.clientHeight;
  for (const element of text) {
    const { top, bottom } = element.getBoundingClientRect();
    if (top >= viewportHeight || bottom <= 0) observer.observe(element);
  }
})();
