import { createGallery } from './assets/street.js?v=gallery1';

const page = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionOff = () => page.dataset.paused === 'true' || reducedMotion.matches;
const scene = document.querySelector('#scene');
const coarse = matchMedia('(pointer: coarse)');
if (coarse.matches) document.querySelector('.scene-notes > span').textContent = 'Tap or slide to reveal a message';
const swap = document.querySelector('#swap-scene');
const choices = {
  mono:  [['black-prism', 'Black Prism'], ['planet-scale', 'Planet Scale']],
  blue:  [['snow-train', 'Snow Train'], ['saturn-rise', 'Saturn Rise']],
  green: [['misty-forest', 'Misty Forest'], ['green-storm', 'Green Storm']],
  red:   [['earthrise', 'Earthrise'], ['desert-night', 'Desert Night']]
};
// Short quotations from The Matrix (1999). Keep the art and line together
// so a theme change always updates the visible scene and its hidden layer.
const messages = {
  'black-prism': {
    line: "What is real?",
    art: String.raw`                /\
               /  \
              / .  \        .--'
             /  : . \  .--''
____________/__.:.-==\==========
-----------/--. :  .  \  ''--..
          / .  \: '  . \       '--
         /______V_______\
      .-'       :        '-.
     '----------'-----------'`
  },
  'planet-scale': {
    line: "There is no spoon.",
    art: String.raw`                     _..----.
                  .-' .::;;:. '.
                .' .:;;:'      |
               / .:;:'    .   /
              | .:;'    .'   /
              | ::.  .-'   .'
               \ '----' .-'
                |  .--''
                | |
              .' /
          _.-' .'
      _.-'  .-'
  .--'  .:-'
 (  _..-'
  ''`
  },
  'snow-train': {
    line: "That is the sound of inevitability.",
    art: String.raw`       .----[===]----.
      /   .--(*)--.   \
     | .-----..-----. |
     | |  /  ||  /  | |
  *  | '-----''-----' |    *
     |  (o)  ==  (o)  |
.....|_____ .--. _____|.....
     '==o=='----'==o=='
      _/==========\_
    _/==============\_
  _/==================\_`
  },
  'saturn-rise': {
    line: "Free your mind.",
    art: String.raw`       *     .----.          ..
          .-' ...  '-.  ..--' /
 .       / .-::::-.  \'   .-'
        / ::::::.. .-'|.-'
     .-'| ::::..-'  .-|
  .-'   \..-'  _.-'  /    .
 /  ..-'  _.-'  ... /
/_.'_.--' '-.____.-'
'--'        .           *`
  },
  'misty-forest': {
    line: "Follow the white rabbit.",
    art: String.raw`                 .-.
            __  / / \
           /  \/ /| |
          | |\ \  | |
          | | \ \ | |
           \ '._ \| |___
            '.__'       '-.
               /    .--.   \  .-'
              |     ( @)    >'---
              |       _..--'====-
           _.'     .-'__.-'V
       _.-'          / |
     .'             /  |  __
    /     .--.        /.-' _)
   /    .'    \   |  (___./
  |            |   \__  \
.-:           /    /  '._)
(  \         /  _.'____
 '--\___..--'--'__  \  \.
        '---------'--'--'`
  },
  'green-storm': {
    line: "Stop trying to hit me and hit me!",
    art: String.raw`          .---.
     .---'     '--.
   .'   .--.       '--.
 .(          .-..      ).
(_______    ____  _______)
  '  / /   /   '   /  '
/     /___  '--.     /
     '---/   .'  /   '
  /     /  .'       /
       / .'
      /.'`
  },
  'earthrise': {
    line: "Don't think you are, know you are.",
    art: String.raw`        .     *       .
   +       (     )
         (  ((o))  )    *
           ( /|\ )
     .      / | \      .
          _/_ | _\_
      .-''   '|'   ''-.
   .-'  ..     __    . '-.
 .' .-'  '._.-'  '--. '.  '.
/.-'  ...     :::::  '-.    \_`
  },
  'desert-night': {
    line: "Welcome to the desert of the real.",
    art: String.raw`       .              _..    .
   *                .' /
                    |  \__
          /\         '.__.'  *
         /: \         /\
    /\  /::  \       /: \
___/  \/:::   \_____/::  \_____
      '----....____     ....---'
_..---''''---..    ''--'
               ''--.._________`
  }
};
const picks = new Map();
let theme, slug, update, worker, previousState;
let city = scene.querySelector('canvas');
let inView = false;

function chooseScene() {
  theme = page.dataset.theme;
  // Random first visit, then always show the other piece on a return.
  const index = picks.has(theme) ? 1 - picks.get(theme) : Math.floor(Math.random() * 2);
  picks.set(theme, index);
  const [id, title] = choices[theme][index];
  slug = id;
  scene.dataset.scene = id;
  const message = messages[id];
  scene.querySelector('.secret-art').textContent = message.art;
  scene.querySelector('.secret-line').textContent = message.line;
  scene.style.setProperty('--quote-size', Math.min(8.4, 200 / message.line.length) + 'cqw');
  scene.classList.remove('ready', 'unavailable');
  scene.setAttribute('aria-label', 'Explore ' + title + '. Press Enter and use the arrow keys.');
  document.querySelector('[data-scene-name]').textContent = title;
  document.querySelector('[data-scene-source]').href = 'https://ascii.rest/' + id + '/';
  swap.title = 'Show ' + choices[theme][1 - index][1];
  updateCity();
}
function presented(message) {
  if (message.slug !== slug) return;
  if (message.failed) {
    if (worker) return useLocalRenderer();
    scene.classList.add('unavailable');
    return;
  }
  scene.closest('.night').style.setProperty('--scene-ground', message.ground);
  scene.classList.add('ready');
}
function useLocalRenderer() {
  worker?.terminate();
  worker = null;
  // A transferred canvas cannot be reclaimed if worker startup failed.
  const replacement = city.cloneNode(false);
  city.replaceWith(replacement);
  city = replacement;
  update = createGallery(city, presented);
  previousState = null;
  updateCity();
}
// Keep all 200 columns, but avoid a 1600 × 800 pixel upload on small phones.
const cellSize = () => Math.min(coarse.matches ? 5 : 8, Math.max(4, Math.ceil(scene.clientWidth * devicePixelRatio / 200)));
function updateCity() {
  if (!update) return;
  const resolution = cellSize();
  const running = inView && !document.hidden && page.dataset.paused !== 'true'
    && !scene.hasAttribute('data-covered') && !document.body.classList.contains('rain-only');
  if (previousState?.slug === slug && previousState.resolution === resolution && previousState.running === running) return;
  previousState = { slug, resolution, running };
  update(previousState);
}
function startCity() {
  if (!window.Worker || !city.transferControlToOffscreen) return useLocalRenderer();
  try {
    worker = new Worker(new URL('./assets/street.js?v=gallery1', import.meta.url), { type: 'module' });
    worker.onerror = useLocalRenderer;
    worker.onmessage = event => presented(event.data);
    const canvas = city.transferControlToOffscreen();
    update = state => worker.postMessage(state);
    worker.postMessage({ canvas, slug, resolution: cellSize(), running: false }, [canvas]);
    updateCity();
  } catch {
    useLocalRenderer();
  }
}
chooseScene();
swap.addEventListener('click', chooseScene);
new MutationObserver(() => {
  if (page.dataset.theme !== theme) chooseScene();
}).observe(page, {attributes:true, attributeFilter:['data-theme']});
const warmup = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  warmup.disconnect();
  if (!update) startCity();
}, { rootMargin: '480px' });
if (location.hash === '#scene' || location.hash === '#tokyo') startCity();
else warmup.observe(scene);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  updateCity();
}).observe(scene);
new ResizeObserver(updateCity).observe(scene);
const playback = new MutationObserver(updateCity);
playback.observe(scene, { attributes: true, attributeFilter: ['data-covered'] });
playback.observe(document.body, { attributes: true, attributeFilter: ['class'] });
playback.observe(page, { attributes: true, attributeFilter: ['data-paused'] });
document.addEventListener('visibilitychange', updateCity);

// The moving aperture only affects the foreground. Never rescale the street.
let lensFrame, lastFrame, lensTimer;
let x = 50, y = 50, targetX = 50, targetY = 50, radius = 0, open = false;
function drift(now) {
  const dt = Math.min(60, now - lastFrame || 16);
  lastFrame = now;
  const follow = motionOff() ? 1 : 1 - Math.exp(-dt / 80);
  x += (targetX - x) * follow;
  y += (targetY - y) * follow;
  const size = open ? 1 : 0;
  const opening = scene.classList.contains('touch-lens') ? 105 : 235;
  radius += (size - radius) * (motionOff() ? 1 : 1 - Math.exp(-dt / (open ? opening : 140)));
  if (Math.abs(size - radius) < .002) radius = size;
  scene.classList.toggle('exploring', radius > 0);
  scene.style.setProperty('--x', x + '%');
  scene.style.setProperty('--y', y + '%');
  scene.style.setProperty('--r', radius);
  lensFrame = Math.abs(x - targetX) + Math.abs(y - targetY) > .04 || radius !== size
    ? requestAnimationFrame(drift) : 0;
}
function aperture(show, px = targetX, py = targetY) {
  clearTimeout(lensTimer);
  targetX = px;
  targetY = py;
  if (!radius) { x = px; y = py; }
  open = show;
  if (!lensFrame) {
    lastFrame = performance.now();
    lensFrame = requestAnimationFrame(drift);
  }
}
function explore(e) {
  if (!e.isPrimary) return;
  const touch = e.pointerType === 'touch';
  scene.classList.toggle('touch-lens', touch);
  const rect = scene.getBoundingClientRect();
  const px = (e.clientX - rect.left) * 100 / rect.width;
  const py = (e.clientY - rect.top) * 100 / rect.height;
  // Keep the lens over the art and quote even when a thumb runs along the edge.
  aperture(true, px, touch ? Math.min(77, Math.max(28, py - 8)) : py);
}
scene.addEventListener('pointerdown', explore);
scene.addEventListener('pointermove', explore);
scene.addEventListener('pointerup', e => {
  if (e.pointerType === 'touch' && e.isPrimary) lensTimer = setTimeout(() => aperture(false), 2200);
});
scene.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') aperture(false); });
scene.addEventListener('pointercancel', () => aperture(false));
scene.addEventListener('blur', () => aperture(false));
scene.addEventListener('click', e => {
  if (!e.detail) aperture(!open, 50, 55);
});
scene.addEventListener('keydown', e => {
  if (e.key === 'Escape') aperture(false);
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  aperture(true, Math.min(90, Math.max(10, targetX + (e.key === 'ArrowLeft' ? -9 : 9))), 55);
});

const signature = document.querySelector('#signature');

// Hue, lightness, chroma. Interpolate around the whole wheel without stopping
// at the keys. Hue wraps by a complete revolution, including at the seam.
const spectrum = [
  [27,65,25], [56,76,19], [98,92,19], [145,83,24], [207,83,15],
  [245,71,18], [264,56,25], [283,57,25], [305,65,26], [323,69,26],
  [350,76,20], [370,60,24]
];
const period = 18000;
function light(elapsed) {
  const t = elapsed / period * spectrum.length;
  const base = Math.floor(t);
  const f = t - base;
  const key = i => {
    const turn = Math.floor(i / spectrum.length);
    const [h,l,c] = spectrum[i - turn * spectrum.length];
    return [h + turn * 360,l,c];
  };
  const a = key(base - 1), b = key(base), c = key(base + 1), d = key(base + 2);
  const [hue, luminance, chroma] = b.map((v,i) =>
    v + .5 * f * (c[i] - a[i] + f * (2*a[i] - 5*v + 4*c[i] - d[i] + f * (3*(v-c[i]) + d[i] - a[i]))));
  return 'oklch(' + luminance + '% ' + chroma / 100 + ' ' + hue + ')';
}

// Generate a smooth repeating color track once. Only nearby hashes animate.
const wheel = Array.from({ length: 97 }, (_, i) => ({ color: light(period * i / 96) }));
const touchWheel = wheel.filter((_, i) => i % 4 === 0);
let columns, rows, layout;
let active = new Map();
let selected, glowTimer;
const marks = new Map();
const fading = new Map();

function release(node, animation) {
  // Use the position on the color wheel rather than forcing a style read for
  // every hash. "inherit" follows the signature's gray in the current theme.
  const phase = animation?.effect.getComputedTiming().progress;
  animation?.cancel();
  node.removeAttribute('data-heat');
  if (phase == null || motionOff() || document.hidden) return;
  const fade = node.animate([
    { color: light(phase * period) },
    { color: 'inherit' }
  ], { duration: 1500, easing: 'cubic-bezier(.25, 0, .3, 1)' });
  fading.set(node, fade);
  fade.onfinish = () => {
    if (fading.get(node) === fade) fading.delete(node);
  };
}

function darken() {
  clearTimeout(glowTimer);
  for (const [node, animation] of active) release(node, animation);
  active.clear();
  selected = null;
}

function resetSignature() {
  darken();
  for (const fade of fading.values()) fade.cancel();
  fading.clear();
}

function typeset() {
  const width = signature.clientWidth;
  const compact = width < 730;
  const key = compact;
  if (layout === key) return;
  layout = key;
  resetSignature();
  marks.clear();
  const grid = signatureGrid(compact);
  columns = grid.columns;
  rows = grid.rows;
  signature.style.setProperty('--cols', columns);
  signature.style.setProperty('--rows', rows);
  const fragment = document.createDocumentFragment();
  for (const index of grid.cells) {
    const gx = index % columns, gy = Math.floor(index / columns);
    const node = document.createElement('span');
    node.style.gridArea = (gy + 1) + ' / ' + (gx + 1);
    node.textContent = '#';
    fragment.append(node);
    marks.set(index, { node, gx, gy });
  }
  signature.replaceChildren(fragment);
}

function illuminate(mark, touch = false) {
  if (selected === mark) return;
  if (!mark) return darken();
  selected = mark;
  const next = new Map();
  const still = motionOff();
  const radius = touch ? 9 : 6;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = mark.gx + dx, y = mark.gy + dy;
      if (x < 0 || x >= columns) continue;
      const cell = marks.get(y * columns + x);
      const distance = Math.hypot(dx, dy * 1.25);
      if (!cell || distance > radius) continue;
      const node = cell.node;
      const d = distance * 6 / radius;
      const heat = d === 0 ? 'core' : d < 2 ? 'near' : d < 3.5 ? 'warm' : d < 5 ? 'edge' : 'fringe';
      let animation = active.get(node);
      if (node.dataset.heat !== heat) {
        node.dataset.heat = heat;
        // Moving across a stroke keeps overlapping hashes on their current hue.
        if (!animation) {
          fading.get(node)?.cancel();
          fading.delete(node);
          animation = !still && node.animate ? node.animate(touch ? touchWheel : wheel, {
            duration: period, iterations: Infinity, fill: 'both',
            delay: distance * 42
          }) : null;
        }
      }
      next.set(node, animation);
    }
  }
  for (const [node, animation] of active) {
    if (!next.has(node)) release(node, animation);
  }
  active = next;
}

function track(event) {
  if (!event.isPrimary) return;
  clearTimeout(glowTimer);
  const box = signature.getBoundingClientRect();
  const x = Math.floor((event.clientX - box.left) * columns / box.width);
  const y = Math.floor((event.clientY - box.top) * rows / box.height);
  const touch = event.pointerType === 'touch';
  let mark = x >= 0 && x < columns ? marks.get(y * columns + x) : null;
  if (touch && !mark) {
    // A finger can easily land in the spaces between two strokes.
    let best = 36;
    for (const candidate of marks.values()) {
      const distance = (candidate.gx - x) ** 2 + ((candidate.gy - y) * 1.25) ** 2;
      if (distance < best) { mark = candidate; best = distance; }
    }
  }
  illuminate(mark, touch);
}
signature.addEventListener('pointermove', track);
signature.addEventListener('pointerdown', track);
signature.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') darken(); });
signature.addEventListener('pointercancel', darken);
signature.addEventListener('pointerup', e => {
  if (e.pointerType === 'touch' && e.isPrimary) glowTimer = setTimeout(darken, 180);
  else if (e.pointerType === 'pen') darken();
});
signature.addEventListener('focus', () => {
  if (signature.matches(':focus-visible')) illuminate(marks.values().next().value);
});
signature.addEventListener('blur', darken);
signature.addEventListener('keydown', e => {
  if (e.key === 'Escape') return darken();
  if (!e.key.startsWith('Arrow')) return;
  e.preventDefault();
  if (!selected) return illuminate(marks.values().next().value);
  const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
  const sign = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
  let best = Infinity, candidate;
  for (const mark of marks.values()) {
    const x = mark.gx - selected.gx, y = mark.gy - selected.gy;
    const distance = (horizontal ? x : y) * sign;
    const score = distance + Math.abs(horizontal ? y : x) * 3;
    if (distance > 0 && score < best) { candidate = mark; best = score; }
  }
  if (candidate) illuminate(candidate);
});
typeset();
new ResizeObserver(typeset).observe(signature);
function updateSignatureMotion() {
  resetSignature();
  document.querySelector('#signature-hint').textContent = motionOff()
    ? 'Hover, touch or use arrow keys to light up the letters'
    : coarse.matches ? 'Tap to light up · Hold or slide to change colors' : 'Hold to watch the colors change';
}
updateSignatureMotion();
new MutationObserver(updateSignatureMotion).observe(page, {attributes:true, attributeFilter:['data-paused']});
reducedMotion.addEventListener('change', updateSignatureMotion);
document.addEventListener('visibilitychange', resetSignature);
