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
function render() {
  if (!animated) return;
  const progress = 3 * clamp(scrollY / (3 * unit()));
  // Camera starts following before the rider reaches the edge of each stop.
  const pan =
    ease((progress - 0.32) / 0.68) + ease((progress - 1.16) / 0.4) + ease((progress - 2.26) / 0.74);
  // The river is a single panorama underneath both the artwork and the stairs.
  variable('shore', 100 - 107 * clamp(pan) - 13 * clamp(pan - 1) - 85 * clamp(pan - 2) + 'vw');
  const next = Math.round(pan);
  const transfer = scenes.some((s, i) => i !== next && s.contains(document.activeElement));
  scenes.forEach((s, i) => {
    s.style.transform = 'translate3d(' + 100 * (i - pan) + '%,0,0)';
    s.style.opacity = String(clamp((1 - Math.abs(i - pan)) * 8));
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
  variable('truck', ease(progress / 0.72) * (portrait.matches ? 104 : 66) + 'vw');
  variable('wheel', progress * 940 + 'deg');
  variable('depth', -progress * 5 + 'vw');
  const approach = ease((progress - 1.45) / 0.11);
  const pick = ease((progress - 1.56) / 0.1);
  const descent = clamp((progress - 1.66) / 0.34);
  const exit = ease((progress - 2.26) / 0.74);
  variable('pave', -(Math.min(progress, 1.56) * 140 + exit * 100) + 'vw');
  variable('reveal', String(ease((progress - 1.65) / 0.32)));
  variable('camera-y', -8 * approach + 5 * descent + '%');
  variable('arrival', 10 * (1 - ease((progress - 1.65) / 0.32)) + 'vh');
  const panel = scenes[2].querySelector<HTMLElement>('.panel')!;
  panel.inert = progress < 1.72;
  variable('walk-end', 100 * clamp(pan - 1) * (pan <= 2 ? 1 : 0) + '%');
  variable('walk-start', (pan > 2 ? 100 * (1 - clamp(pan - 2)) : 0) + '%');
  variable('rise', (portrait.matches ? 14 : 31) * (1 - approach) + '%');
  variable('focus', String(1 + 0.065 * Math.sin(progress * Math.PI)));
  const step = descent * 8;
  const lift = Math.sin(step * Math.PI);
  // Hold the rider on the left while the path passes under the wheels.
  const x = 14 + 6 * ease(progress / 0.65) + 28 * descent + 62 * exit;
  const compact = portrait.matches;
  const carve = Math.sin(progress * 24);
  const ride = 1 - pick;
  // Follow each tread, then transfer weight onto the next one.
  const tread = (Math.floor(step) + ease(((step % 1) - 0.2) / 0.8)) / 8;
  const drop = compact ? 14 : 31;
  const y = 87 - drop * approach + drop * tread + 1.3 * carve * ride - Math.abs(lift) * 0.7;
  variable('arm', 26 * carve * ride + 15 * lift + 'deg');
  variable('deck', 2.5 * carve * ride + 'px');
  variable('roll', 1 + carve * 0.045 * ride + '');
  variable('swivel', carve * 10 * ride + 'deg');
  actor.style.left = x + '%';
  actor.style.top = y + '%';
  actor.style.opacity = String(1 - ease((progress - 2.28) / 0.24));
  const swing = Math.sin(progress * 24 + 0.65) * ride;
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
  if (!animated) scenes[2].querySelector<HTMLElement>('.panel')!.inert = false;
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
