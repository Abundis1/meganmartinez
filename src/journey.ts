const journey = document.querySelector<HTMLElement>('.journey')!;
const scenes = [...document.querySelectorAll<HTMLElement>('.scene')];
const actor = document.querySelector<HTMLElement>('.actor')!;
const motion = document.querySelector<HTMLButtonElement>('#motion')!;
const controls = document.querySelector<HTMLElement>('.fixed-foot')!;
const indicator = controls.querySelector('span')!;
const jump = controls.querySelector('a')!;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const short = matchMedia('(max-height: 349px), (max-width: 299px)');
const portrait = matchMedia('(max-aspect-ratio: 6/5),(max-width:800px)');
let manual = reduce.matches;
let active = 0;
let animated = false;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const unit = () => (journey.offsetHeight - innerHeight) / 3;
const variable = (key: string, value: string) => journey.style.setProperty('--' + key, value);
const atlas = document.querySelector<HTMLElement>('.atlas')!;

const path = document.querySelector<SVGPathElement>('#walk')!;
const routeLength = path.getTotalLength();

function render() {
  if (!animated) return;
  const p = 3 * clamp(scrollY / (3 * unit()));
  const exit = ease((p - 2.25) / 0.75);
  const pick = ease((p - 1.53) / 0.11);
  const descent = clamp((p - 1.64) / 0.36);
  // Sample the actual pavement path. Slow down briefly at the river artwork.
  const corner = 870 + (175 * Math.PI) / 2 + 335 + (195 * Math.PI) / 2;
  const approach = corner + 360;
  const distance =
    p <= 1
      ? 240 + (approach - 240) * (p + 0.12 * Math.sin(p * Math.PI))
      : approach + (routeLength - approach) * ease((p - 1) / 0.53);
  const point = path.getPointAtLength(distance);
  const step = descent * 10;
  const fraction = step - Math.floor(step);
  const landing = Math.floor(step) + ease((fraction - 0.12) / 0.88);
  const x = point.x + 27 * step + 95 * ease((p - 2.02) / 0.22);
  const y = point.y + 60 * landing;

  // Follow the same bank downward. Only the last stop travels sideways.
  const eye =
    590 + 60 * ease((p - 0.46) / 0.3) - 215 * ease((p - 1.21) / 0.32) + 175 * ease((p - 1.64) / 0.36);
  const camera = point.y + 60 * step - eye;
  variable('avenue-copy', String(1 - ease((p - 0.37) / 0.14)));
  variable('river-copy', String(ease((p - 0.46) / 0.14)));
  atlas.style.transform = 'translate3d(' + -exit * 100 + '%,' + -camera / 8 + '%,0)';
  const next = exit >= 0.5 ? 3 : p >= 1.75 ? 2 : p >= 0.68 ? 1 : 0;
  const transfer = scenes.some((s, i) => i !== next && s.contains(document.activeElement));
  scenes.forEach((s, i) => {
    s.inert = i !== next;
  });
  active = next;
  const link = scenes[active].querySelector<HTMLAnchorElement>('.foot a')!;
  if (jump.hash !== link.hash || !jump.textContent) {
    jump.href = link.hash;
    jump.textContent = link.textContent;
    indicator.textContent = 'Maqueta · 0' + (next + 1);
  }
  if (transfer) scenes[next].focus({ preventScroll: true });
  variable('truck', ease(p / 0.48) * (portrait.matches ? 108 : 68) + 'vw');
  variable('wheel', p * 1400 + 'deg');
  variable('reveal', String(ease((p - 1.61) / 0.33)));
  variable('arrival', 12 * (1 - ease((p - 1.61) / 0.33)) + 'vh');

  const ride = 1 - pick;
  const carve = Math.sin(distance / 68);
  const lift = Math.sin(step * Math.PI);
  const turn = ease((distance - 1190) / 340) - ease((p - 1.48) / 0.15);
  variable('turn', String((turn > 0.5 ? -1 : 1) * (1 - 0.28 * Math.sin(turn * Math.PI))));
  actor.style.left = x / 14.4 - exit * 100 + '%';
  actor.style.top = (y - camera) / 8 + 0.95 * carve * ride + 2 * descent - Math.abs(lift) * 0.7 + '%';
  variable('arm', 26 * carve * ride + 15 * lift + 'deg');
  variable('deck', 2.5 * carve * ride + 'px');
  variable('roll', 1 + carve * 0.045 * ride + '');
  variable('swivel', carve * 10 * ride + 'deg');
  const swing = Math.sin(distance / 68 + 0.65) * ride;

  variable('tilt', swing * 13 - Math.sin(pick * Math.PI) * 34 + 'deg');
  variable('bend', Math.sin(pick * Math.PI) * 23 + swing * swing * 8 + '%');
  variable('twist', carve * ride * 1.5 + 'deg');
  variable('lift', -pick * 34 + '%');
  variable('carry', pick * 84 + 'deg');
  variable('shift', -pick * 39 + '%');
  variable('stride', lift * 21 + swing * 3 + 'deg');
  variable('foot-a', Math.min(0, lift) * 17 + carve * ride * 4 + '%');
  variable('foot-b', Math.min(0, -lift) * 17 - carve * ride * 4 + '%');
}
let flight = 0;
function stopFlight() {
  cancelAnimationFrame(flight);
  flight = 0;
}
for (const input of ['wheel', 'touchstart', 'keydown', 'pointerdown'])
  addEventListener(input, stopFlight, { passive: true });
function go(i: number, focus = true, travel = false) {
  stopFlight();
  const scene = scenes[i];
  if (!scene) return;
  if (animated && travel && !reduce.matches) {
    const from = scrollY,
      distance = Math.round(unit() * i) - from;
    const start = performance.now();
    const duration = Math.min(2300, 450 + Math.abs(distance / unit()) * 1050);
    function step(now: number) {
      const t = clamp((now - start) / duration);
      window.scrollTo(0, from + distance * ease(t));
      if (t < 1) flight = requestAnimationFrame(step);
      else go(i, focus);
    }
    flight = requestAnimationFrame(step);
    return;
  }
  if (animated) window.scrollTo(0, Math.round(unit() * i));
  else scene.scrollIntoView();
  render();
  if (focus) scene.focus({ preventScroll: true });
}
function target() {
  return scenes.findIndex((s) => '#' + s.id === location.hash);
}
function mode(initial = false) {
  stopFlight();
  const current = animated
    ? active
    : scenes.findIndex((s) => s.getBoundingClientRect().bottom > innerHeight * 0.5);
  animated = !manual && !short.matches;
  journey.classList.toggle('animated', animated);
  controls.hidden = !animated;
  if (!animated) atlas.style.transform = '';
  motion.hidden = short.matches;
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
short.addEventListener('change', () => mode());
reduce.addEventListener('change', () => {
  manual = reduce.matches;
  mode();
});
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
    go(i, true, true);
  }
});
mode(true);

const cinema = document.querySelector<HTMLDialogElement>('#cinema')!;
const movie = cinema.querySelector('video')!;
const message = cinema.querySelector<HTMLElement>('#film-error')!;
const watch = document.querySelector<HTMLButtonElement>('#watch')!;
watch.onclick = () => {
  stopFlight();
  message.hidden = true;
  cinema.showModal();
  movie.src = innerWidth < innerHeight ? '/video/paseo-vertical.mp4' : '/video/paseo.mp4';
  movie.play().catch(() => {
    if (movie.error && cinema.open) message.hidden = false;
  });
};
cinema.querySelector<HTMLButtonElement>('#end-film')!.onclick = () => cinema.close();
cinema.onclose = () => {
  movie.pause();
  movie.removeAttribute('src');
  movie.load();
  watch.focus({ preventScroll: true });
};
