/* Sticky Header, Scroll Progress, Scroll-Spy, and Accessible Mobile Drawer */
export function initNavigation() {
  const header = document.getElementById('hd');
  const prog = document.getElementById('prog');
  const navLinks = Array.from(document.querySelectorAll('.main-nav a, .mobile-drawer nav a'));
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  function onScroll() {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('sc', y > 20);
    if (prog) prog.style.transform = `scaleX(${maxScroll > 0 ? y / maxScroll : 0})`;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const sectionIds = ['work', 'packages', 'services', 'about', 'contact'];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('on', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: '-40% 0px -52% 0px' }
  );

  sectionIds.forEach((id) => {
    const target = document.getElementById(id);
    if (target) observer.observe(target);
  });

  function openDrawer() {
    if (!drawer || !menuBtn) return;
    drawer.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawer || !menuBtn) return;
    drawer.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restoreFocus) menuBtn.focus();
  }

  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer(true));

  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeDrawer(false));
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && !drawer.hidden) {
      closeDrawer(true);
    }
  });
}
