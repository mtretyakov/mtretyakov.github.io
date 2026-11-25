(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#main-menu');
  const desktop = window.matchMedia('(min-width: 1100px)');
  let headerHeight = 0;
  let refreshActiveObserver = () => {};

  function measureHeader() {
    if (!header) return;
    const measuredHeight = header.getBoundingClientRect().height;
    if (!Number.isFinite(measuredHeight) || measuredHeight < 0) return;
    const height = Math.ceil(measuredHeight);
    document.documentElement.style.setProperty('--header-height', `${height}px`);
    if (height !== headerHeight) {
      headerHeight = height;
      refreshActiveObserver();
    }
  }

  function setMenuOpen(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    measureHeader();
  }

  if (toggle && menu) {
    setMenuOpen(false);
    toggle.addEventListener('click', () => {
      setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a')) {
        setMenuOpen(false);
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggle.focus();
      }
    });
    const closeOnBreakpoint = () => setMenuOpen(false);
    if (desktop.addEventListener) desktop.addEventListener('change', closeOnBreakpoint);
    else desktop.addListener(closeOnBreakpoint);
  }

  document.querySelectorAll('button[data-accordion]').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    panel.hidden = button.getAttribute('aria-expanded') !== 'true';
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(expanded));
      panel.hidden = !expanded;
    });
  });

  measureHeader();
  if (header && 'ResizeObserver' in window) {
    new ResizeObserver(measureHeader).observe(header);
  }
  window.addEventListener('resize', () => {
    measureHeader();
    refreshActiveObserver();
  });

  const sectionIds = ['home', 'about', 'details', 'vote', 'stimmabgabe'];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
  const links = menu ? Array.from(menu.querySelectorAll('a[href^="#"]')) : [];
  if (!sections.length || !links.length) return;

  function setCurrent(id) {
    let active = links.find(link => link.getAttribute('href') === `#${id}`);
    if (!active && id === 'stimmabgabe') {
      active = links.find(link => link.getAttribute('href') === '#vote');
    }
    links.forEach(link => {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function followHash() {
    const id = window.location.hash.slice(1);
    if (sectionIds.includes(id) && document.getElementById(id)) setCurrent(id);
  }

  if ('IntersectionObserver' in window) {
    let observer;
    refreshActiveObserver = () => {
      if (observer) observer.disconnect();
      observer = undefined;
      const viewportHeight = Math.round(window.innerHeight);
      // A hidden or closing viewport can briefly have no usable height.
      if (!Number.isFinite(viewportHeight) || viewportHeight < 2) return;
      const line = Math.min(viewportHeight - 1, Math.max(1, Math.round(headerHeight + 1), Math.round(viewportHeight * 0.2)));
      const bottom = Math.max(0, viewportHeight - line - 1);
      observer = new IntersectionObserver(() => {
        const current = sections.filter(section => {
          const rect = section.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        }).pop();
        if (current) setCurrent(current.id);
      }, { rootMargin: `-${line}px 0px -${bottom}px 0px`, threshold: 0 });
      sections.forEach(section => observer.observe(section));
    };
    refreshActiveObserver();
  }
  setCurrent('home');
  followHash();
  window.addEventListener('hashchange', followHash);
})();
