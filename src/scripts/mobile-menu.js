const header = document.querySelector('body > header');
const headerMain = header.querySelector('.header-main');
const toggle = headerMain.querySelector('.menu-toggle');
const contact = headerMain.querySelector('.header-contact');
const navWrap = header.querySelector('.nav-wrap');
const nav = navWrap.querySelector('.nav');
const menu = document.getElementById('mobile-menu');

if (typeof menu.showModal === 'function') {
  const mobileLayout = window.matchMedia('(max-width: 900px)');

  toggle.addEventListener('click', () => {
    menu.append(nav, contact);
    menu.showModal();
    menu.scrollTop = 0;
    toggle.setAttribute('aria-expanded', 'true');
  });

  menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
  nav.addEventListener('click', (event) => {
    if (menu.open && event.target.closest('a')) menu.close();
  });
  menu.addEventListener('close', () => {
    if (menu.open) return;
    navWrap.append(nav);
    toggle.before(contact);
    toggle.setAttribute('aria-expanded', 'false');
  });
  mobileLayout.addEventListener('change', ({ matches }) => {
    if (!matches && menu.open) menu.close();
  });
}
