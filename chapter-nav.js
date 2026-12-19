const rail = document.querySelector('.chapter-rail');
const toggle = rail.querySelector('button');
const links = [...rail.querySelectorAll('a')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
const compact = matchMedia('(max-width: 1050px), (max-height: 580px), (hover: none)');

function setExpanded(open) {
  toggle.setAttribute('aria-expanded', String(open));
  rail.classList.toggle('expanded', open);
}

toggle.addEventListener('click', () => setExpanded(!rail.classList.contains('expanded')));
document.addEventListener('pointerdown', event => {
  if (!rail.contains(event.target)) setExpanded(false);
});
rail.addEventListener('focusout', event => {
  if (!rail.contains(event.relatedTarget)) setExpanded(false);
});
rail.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    setExpanded(false);
    if (compact.matches) toggle.focus();
    else event.target.blur();
  }
});
compact.addEventListener('change', () => setExpanded(false));

// Jump directly across long scroll scenes while retaining fragment history.
rail.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const section = sections[links.indexOf(link)];
  setExpanded(false);
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  section.scrollIntoView({behavior:'instant', block:'start'});
  const target = section.querySelector('h2') || section;
  target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
  target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
  updateRail();
});

let activeLink;
let pendingFrame = 0;
function updateRail() {
  pendingFrame = 0;
  const line = innerHeight * .36;
  let index = sections.length - 1;
  while (index > 0 && sections[index].getBoundingClientRect().top > line) index--;
  if (links[index] === activeLink) return;
  activeLink?.removeAttribute('aria-current');
  activeLink = links[index];
  activeLink.setAttribute('aria-current', 'location');
}
function scheduleRail() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateRail);
}
window.addEventListener('scroll', scheduleRail, {passive:true});
window.addEventListener('resize', scheduleRail);
window.addEventListener('pageshow', scheduleRail);
updateRail();
