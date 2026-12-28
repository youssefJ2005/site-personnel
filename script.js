document.documentElement.classList.add('js-ready');
const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.site-nav');
if(toggle&&nav){const close=()=>{toggle.setAttribute('aria-expanded','false');toggle.classList.remove('menu-open');nav.classList.remove('is-open');toggle.querySelector('.sr-only').textContent='Ouvrir le menu'};toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.classList.toggle('menu-open',open);nav.classList.toggle('is-open',open);toggle.querySelector('.sr-only').textContent=open?'Fermer le menu':'Ouvrir le menu'});nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus()}});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close()})}

// Reveal individual steps and page sections. Observer plus viewport fallback prevents hidden content.
const revealTargets = document.querySelectorAll('main > section:not(.home-hero), .timeline article, .project-panel, .contact-options a');
const stepTargets = document.querySelectorAll('.step-card');
const allRevealTargets = [...revealTargets, ...stepTargets];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = window.matchMedia('(max-width: 767px)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  allRevealTargets.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${smallScreen ? (index % 2) * 40 : (index % 4) * 80}ms`);
  });
  const makeVisible = element => {
    element.classList.add('is-visible');
    setTimeout(() => element.classList.remove('reveal-on-scroll', 'is-visible'), 1000);
  };
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { makeVisible(entry.target); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -12px 0px' });
  allRevealTargets.forEach(element => revealObserver.observe(element));
  const revealVisibleNow = () => {
    const viewportHeight = window.innerHeight;
    allRevealTargets.forEach(element => {
      if (!element.classList.contains('reveal-on-scroll') || element.classList.contains('is-visible')) return;
      const rect = element.getBoundingClientRect();
      const visible = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
      if (visible > 0 && visible / Math.max(rect.height, 1) >= 0.12) makeVisible(element);
    });
  };
  revealVisibleNow();
  let revealFrame = false;
  window.addEventListener('scroll', () => {
    if (!revealFrame) { revealFrame = true; requestAnimationFrame(() => { revealVisibleNow(); revealFrame = false; }); }
  }, { passive: true });
  window.addEventListener('hashchange', revealVisibleNow);
} else {
  allRevealTargets.forEach(element => element.classList.add('is-visible'));
}

const glassHeader = document.querySelector('.site-header, .bar');
if (glassHeader) { let glassQueued = false; const updateGlass = () => { glassHeader.classList.toggle('is-scrolled', window.scrollY > 8); glassQueued = false; }; window.addEventListener('scroll', () => { if (!glassQueued) { glassQueued = true; requestAnimationFrame(updateGlass); } }, { passive: true }); updateGlass(); }

// Animations du robot : jouées une fois quand elles arrivent à l'écran, puis au survol ou au toucher.
document.querySelectorAll('video.boucle').forEach(video => {
  const play = () => { if (video.paused || video.ended) { video.currentTime = 0; video.play().catch(() => {}); } };
  video.addEventListener('click', play);
  if (reducedMotion || !('IntersectionObserver' in window)) return;
  video.addEventListener('pointerenter', play);
  const once = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { play(); once.disconnect(); } }, { threshold: 0.6 });
  once.observe(video);
});
