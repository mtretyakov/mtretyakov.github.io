const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#main-navigation');
let menuCloseTimer;
function setMenu(open, returnFocus = false) {
  clearTimeout(menuCloseTimer);
  menu.dataset.open = String(open);
  menu.inert = !open;
  menu.setAttribute('aria-hidden', String(!open));
  menuButton.setAttribute('aria-expanded', String(open));
  if (returnFocus) menuButton.focus();
}
function addRipple(target, event) {
  const bounds = target.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'menu-ripple';
  ripple.setAttribute('aria-hidden', 'true');
  const size = Math.max(bounds.width, bounds.height) * 2;
  ripple.style.width = ripple.style.height = `${size}px`;
  const pointer = event.type === 'pointerdown' || event.detail > 0;
  const x = pointer ? event.clientX - bounds.left : bounds.width / 2;
  const y = pointer ? event.clientY - bounds.top : bounds.height / 2;
  ripple.style.left = `${x - size / 2}px`;
  ripple.style.top = `${y - size / 2}px`;
  target.append(ripple);
  ripple.addEventListener('animationend', () => ripple.remove(), {once:true});
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let backNavigationTimer;
for (const backLink of document.querySelectorAll('.about-back')) {
  backLink.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || reducedMotion.matches) return;
    event.preventDefault();
    addRipple(backLink, event);
    clearTimeout(backNavigationTimer);
    backNavigationTimer = setTimeout(() => window.location.assign(backLink.href), 180);
  });
}

menuButton.addEventListener('click', event => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  addRipple(menuButton, event);
});
menu.addEventListener('pointerdown', event => {
  const link = event.target.closest('a');
  if (link && event.button === 0) addRipple(link, event);
});
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (event.detail === 0) addRipple(link, event);
  menuCloseTimer = setTimeout(() => setMenu(false), 160);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') setMenu(false, true);
});

const masthead = document.querySelector('.masthead');
const syncHeaderHeight = () => {
  document.documentElement.style.setProperty('--masthead-height', `${masthead.getBoundingClientRect().height}px`);
};
syncHeaderHeight();
new ResizeObserver(syncHeaderHeight).observe(masthead);

function pageScrollTop() {
  const page = document.documentElement;
  return Math.max(0, Math.min(window.scrollY, page.scrollHeight - page.clientHeight));
}

const hideAfter = 120;
let previousScrollTop = pageScrollTop();
let downwardStart = previousScrollTop;
let scrollFrame = 0;

function updateMasthead() {
  const scrollTop = pageScrollTop();
  masthead.classList.toggle('is-over-content', scrollTop > 0);
  if (scrollTop <= 16 || scrollTop < previousScrollTop) {
    masthead.classList.remove('is-scrolled-away');
    downwardStart = scrollTop;
  } else if (scrollTop - downwardStart >= hideAfter) {
    masthead.classList.add('is-scrolled-away');
  }
  previousScrollTop = scrollTop;
  scrollFrame = 0;
}

updateMasthead();
window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateMasthead);
}, {passive: true});
