const journey = document.querySelector<HTMLElement>('.journey')!;
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')];
const actor = document.querySelector<HTMLElement>('.actor')!;
const motion = document.querySelector<HTMLButtonElement>('#motion')!;
const controls = document.querySelector<HTMLElement>('.fixed-foot')!;
const indicator = controls.querySelector('span')!;
const jump = controls.querySelector('a')!;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const short = matchMedia('(max-height: 640px), (max-width: 339px)');
let manual = false;
let active = 0;
let animated = false;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const unit = () => (journey.offsetHeight - innerHeight) / 3;
const variable = (key: string, value: string) => journey.style.setProperty('--' + key, value);
function render() {
  if (!animated) return;
  const progress = 3 * clamp(scrollY / (3 * unit()));
  const pan = [0, 1, 2].reduce((v, i) => v + ease((progress - i - 0.49) / 0.51), 0);
  const next = Math.round(pan);
  const transfer = scenes.some((s, i) => i !== next && s.contains(document.activeElement));
  scenes.forEach((s, i) => {
    s.style.transform = 'translate3d(' + 100 * (i - pan) + '%,0,0)';
    s.style.opacity = String(clamp((1 - (i - pan)) * 8));
    s.inert = i !== next;
  });
  active = next;
  const link = scenes[next].querySelector<HTMLAnchorElement>('.foot a')!;
  if (jump.hash !== link.hash || !jump.textContent) {
    jump.href = link.hash;
    jump.textContent = link.textContent;
    indicator.textContent = 'Maqueta · 0' + (next + 1);
  }
  if (transfer) scenes[next].focus({ preventScroll: true });
  variable('truck', ease(progress / 0.86) * 65 + 'vw');
  variable('wheel', progress * 940 + 'deg');
  variable('depth', (pan - progress) * 11 + 'vw');
  variable('focus', String(1 + 0.065 * Math.sin(progress * Math.PI)));
  const pick = ease((progress - 2) / 0.11);
  const descent = clamp((progress - 2.11) / 0.44);
  const step = descent * 9;
  const lift = Math.sin(step * Math.PI);
  const x =
    14 +
    54 * ease(progress / 0.86) -
    58 * ease((progress - 1) / 0.93) +
    40 * descent +
    70 * ease((progress - 2.55) / 0.45);
  const compact = matchMedia('(max-aspect-ratio: 6/5),(max-width:800px)').matches;
  const y = 87 - (compact ? 15 : 31) * ease((progress - 1.8) / 0.2) + (compact ? 16 : 32) * descent;
  actor.style.left = x + '%';
  actor.style.top = y + '%';
  actor.style.opacity = String(1 - ease((progress - 2.63) / 0.24));
  const swing = Math.sin(progress * 33) * (1 - pick);
  variable('tilt', swing * 9 + Math.sin(pick * Math.PI) * 26 + 'deg');
  variable('bend', Math.sin(pick * Math.PI) * 14 + '%');
  variable('twist', swing * 6 + 'deg');
  variable('lift', -pick * 34 + '%');
  variable('carry', pick * 84 + 'deg');
  variable('shift', -pick * 39 + '%');
  variable('stride', lift * 21 + swing * 5 + 'deg');
  variable('foot-a', Math.min(0, lift) * 17 + '%');
  variable('foot-b', Math.min(0, -lift) * 17 + '%');
  variable(
    'turn',
    String(Math.cos(Math.PI * (ease((progress - 0.83) / 0.12) - ease((progress - 1.76) / 0.15)))),
  );
}
function go(i: number, focus = true) {
  const scene = scenes[i];
  if (!scene) return;
  if (animated) window.scrollTo(0, Math.round(unit() * i));
  else scene.scrollIntoView();
  render();
  if (focus) scene.focus({ preventScroll: true });
}
function target() {
  return scenes.findIndex((s) => '#' + s.id === location.hash);
}
function mode(initial = false) {
  const current = animated
    ? active
    : scenes.findIndex((s) => s.getBoundingClientRect().bottom > innerHeight * 0.5);
  animated = !manual && !reduce.matches && !short.matches;
  journey.classList.toggle('animated', animated);
  controls.hidden = !animated;
  motion.hidden = short.matches || reduce.matches;
  motion.textContent = animated ? 'Sin movimiento' : 'Activar movimiento';
  scenes.forEach((s) => {
    s.style.transform = '';
    s.style.opacity = '';
    s.inert = false;
  });
  render();
  if (initial && target() >= 0) go(target());
  else if (!initial) go(Math.max(current, 0), false);
}
let pending = false;
addEventListener(
  'scroll',
  () => {
    if (!pending)
      requestAnimationFrame(() => {
        render();
        pending = false;
      });
    pending = true;
  },
  { passive: true },
);
addEventListener('resize', render);
addEventListener('hashchange', () => go(target()));
addEventListener('pageshow', render);
for (const m of [short, reduce]) m.addEventListener('change', () => mode());
motion.onclick = () => {
  manual = !manual;
  mode();
};
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const a = e.target.closest('a');
  if (
    !a ||
    a.origin !== location.origin ||
    a.pathname !== '/' ||
    a.search ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey
  )
    return;
  const i = scenes.findIndex((s) => '#' + s.id === a.hash);
  if (i >= 0) {
    e.preventDefault();
    history.pushState(null, '', location.search + a.hash);
    go(i);
  }
});
mode(true);
