const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const computer = makeComputer($('#crt'));
const canvas = $('#rain');
const ctx = canvas.getContext('2d');
const glyphStrip = document.createElement('canvas');
const pause = $('.pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rainMode = () => document.body.classList.contains('rain-only');
let awake = false;
const travel = { rain: 0, signal: 0 };
let heroVisible = true;
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  if (heroVisible) paint();
}).observe($('.computer'));
let paused = root.dataset.paused === 'true';
let time = 0;
let accent;
let animation;
let last = 0;
let width, height;
let streams = [];
const charset = '0123456789ABCDEF:<>/=+*#ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾈﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾙﾚﾛﾜ';

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

let rainName;
function sizeRain() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  if (width === w && height === h && canvas.width === Math.floor(w * scale)) return;
  rainName = null;
  width = w;
  height = h;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  // Separate short and long trails so each layer falls at its own speed.
  streams = [];
  for (let x = 2; x < width; x += 17) {
    const edge = .15 + Math.abs(2 * x / width - 1) ** 3 * 1.1;
    for (let layer = 0; layer < 2; layer++) {
      const length = Math.round(9 + Math.random() * 29);
      streams.push({
        x, edge, length,
        fade: Array.from({ length }, (_, i) => (1 - i / length) ** 1.65 * (i ? .78 : 1.35)),
        speed: 30 + Math.random() * 70,
        start: Math.random() * (height + length * 16),
        strength: (.16 + Math.random() * .52) * (layer ? .45 : 1),
        letters: Array.from({ length }, () => Math.floor(Math.random() * charset.length))
      });
    }
  }
  paint();
}

// Cache characters at double resolution instead of shaping thousands of
// glyphs per frame. The second row holds the bright tips in full rain mode.
function cacheGlyphs() {
  rainName = null;
  glyphStrip.width = charset.length * 34;
  glyphStrip.height = 72;
  const sheet = glyphStrip.getContext('2d');
  sheet.font = '28px Plex, monospace';
  sheet.textBaseline = 'middle';
  for (let i = 0; i < charset.length; i++) {
    sheet.fillStyle = accent;
    sheet.fillText(charset[i], i * 34, 18);
    sheet.fillStyle = '#fff';
    sheet.fillText(charset[i], i * 34, 54);
  }
}

// Typeset the lettering once per size and theme. Reuse a small texture of
// code characters so only the falling light needs updating in each frame.
function makeRainName() {
  const stacked = width < height * .95;
  const lines = stacked ? ['Krishna', 'Gelra'] : ['Krishna Gelra'];
  const layer = document.createElement('canvas');
  const ink = layer.getContext('2d');
  ink.font = '100px Jersey, monospace';
  const size = Math.min(320, width * 86 / ink.measureText(lines[0]).width,
    Math.max(60, height - 120) / lines.length);
  const leading = Math.ceil(size * .73);
  layer.width = Math.ceil(Math.min(width, size * ink.measureText(lines[0]).width / 100 + 24));
  layer.height = Math.ceil(size + leading * (lines.length - 1));
  ink.font = size + 'px Jersey, monospace';
  ink.textAlign = 'center';
  const metrics = ink.measureText('Krishna');
  const baseline = (size + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  lines.forEach((line, i) => ink.fillText(line, layer.width / 2, baseline + i * leading));

  const tile = document.createElement('canvas');
  const step = Math.max(4, Math.min(8, Math.round(size / 27)));
  tile.width = step * 23;
  tile.height = step * 19;
  const code = tile.getContext('2d');
  code.fillStyle = accent;
  code.globalAlpha = .45;
  code.fillRect(0, 0, tile.width, tile.height);
  code.font = 'bold ' + step + 'px Plex, monospace';
  for (let y = 0; y < tile.height; y += step) {
    for (let x = 0; x < tile.width; x += step) {
      code.globalAlpha = .5 + Math.random() * .5;
      code.fillText(charset[Math.floor(Math.random() * charset.length)], x, y + step - 1);
    }
  }
  ink.globalCompositeOperation = 'source-in';
  ink.fillStyle = ink.createPattern(tile, 'repeat');
  ink.fillRect(0, 0, layer.width, layer.height);
  return { layer, x: Math.floor((width - layer.width) / 2), y: Math.floor((height - layer.height) / 2) - 16 };
}

function streamY(stream) {
  return (stream.start + (time + travel.rain) * stream.speed) % (height + stream.length * 16);
}

function lightRainName() {
  rainName ??= makeRainName();
  const { layer, x, y } = rainName;
  ctx.globalAlpha = .53;
  ctx.drawImage(layer, x, y);
  // Repaint the slice behind each passing tip, leaving a soft afterglow.
  ctx.globalCompositeOperation = 'lighter';
  for (const stream of streams) {
    const left = Math.max(x, stream.x);
    const span = Math.min(x + layer.width, stream.x + 17) - left;
    if (span <= 0) continue;
    const distance = (streamY(stream) - y - layer.height * .62) / (layer.height * .56);
    const light = Math.max(0, 1 - distance * distance);
    if (!light) continue;
    ctx.globalAlpha = light * light * (.48 + stream.strength * .72);
    ctx.drawImage(layer, left - x, 0, span, layer.height, left, y, span, layer.height);
  }
  ctx.globalCompositeOperation = 'source-over';
}

function paint() {
  ctx.clearRect(0, 0, width, height);
  const full = rainMode();
  if (full) lightRainName();
  const frame = Math.floor(time * 2);
  for (const stream of streams) {
    const head = Math.floor(streamY(stream) / 16);
    for (let i = 0; i < stream.length; i++) {
      const y = (head - i) * 16;
      if (y < 0) break;
      if (y >= height) continue;
      const top = Math.max(0, 1 - y / (height * .54));
      const bottom = Math.max(0, y / height * 3 - 2);
      const weight = full ? 1.4 : stream.edge + top * .72 + bottom * .22;
      const alpha = weight * stream.strength * stream.fade[i];
      if (alpha < .014) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      const char = stream.letters[(head - i + frame) % stream.length];
      ctx.drawImage(glyphStrip, char * 34, i === 0 && full ? 36 : 0, 34, 36, stream.x, y, 17, 18);
    }
  }
  ctx.globalAlpha = 1;
  if (heroVisible && !full) computer.draw(paused ? 0 : time, awake, travel.signal);
}

function tick(now) {
  if (now - last >= 80) {
    time += Math.min(.1, (now - last) / 1000);
    last = now;
    paint();
  }
  animation = requestAnimationFrame(tick);
}

// Both home links share one typing loop and a stable accessible name.
const brandLabels = all('.brand span');
const identities = ['Krishna Gelra', 'KrishnaG-101', '/in/Krishna-Gelra'];
let typingTimer;
function updateIdentity(index, count, deleting) {
  const label = identities[index];
  for (const node of brandLabels) node.textContent = label.slice(0, count);
  if (paused || document.hidden) return;
  if (count === 0) {
    typingTimer = setTimeout(updateIdentity, 280, (index + 1) % identities.length, 1, false);
  } else if (!deleting && count === label.length) {
    typingTimer = setTimeout(updateIdentity, 2700, index, count - 1, true);
  } else {
    typingTimer = setTimeout(updateIdentity, deleting ? 55 : 100, index, count + (deleting ? -1 : 1), deleting);
  }
}

// Never display a broken image, an empty link, or a fabricated count.
for (const image of all('.badges img')) {
  const syncBadge = () => image.parentElement.classList.toggle('loaded', image.naturalWidth > 0);
  image.addEventListener('load', syncBadge);
  image.addEventListener('error', syncBadge);
  if (image.complete) syncBadge();
}

function setPaused(value) {
  paused = value;
  clearTimeout(typingTimer);
  updateIdentity(0, identities[0].length, false);
  root.dataset.paused = String(value);
  pause.textContent = pause.title = value ? 'Resume motion' : 'Pause motion';
  pause.setAttribute('aria-label', pause.title);
  $('#rain-motion').textContent = pause.textContent;
  cancelAnimationFrame(animation);
  if (!value && !document.hidden) animation = requestAnimationFrame(tick);
  paint();
}

function setTheme(value) {
  root.dataset.theme = value;
  accent = getComputedStyle(root).getPropertyValue('--accent').trim();
  cacheGlyphs();
  computer.tint(accent);
  all('[data-color]').forEach(button => button.setAttribute('aria-pressed', button.dataset.color === value));
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  paint();
}

function chooseTheme(value) {
  setTheme(value);
  save('kg-theme', value);
}

all('[data-color]').forEach(button => button.addEventListener('click', () => chooseTheme(button.dataset.color)));
$('#rain-motion').addEventListener('click', () => pause.click());
pause.addEventListener('click', () => {
  manualPause = !paused;
  setPaused(manualPause);
  save('kg-paused', String(manualPause));
});
$('.computer').addEventListener('pointerenter', () => { awake = true; paint(); });
$('.computer').addEventListener('pointerleave', () => { awake = false; paint(); });
new ResizeObserver(sizeRain).observe(canvas);
document.addEventListener('visibilitychange', () => setPaused(paused));
reduced.addEventListener('change', event => setPaused(manualPause || event.matches));
setTheme(root.dataset.theme);
document.fonts.ready.then(() => { cacheGlyphs(); paint(); });
sizeRain();
setPaused(paused);

const settings = $('#settings');
function showPreferences(open) {
  settings.setAttribute('aria-expanded', String(open));
  $('#preferences').hidden = !open;
}
settings.addEventListener('click', () => showPreferences($('#preferences').hidden));
document.addEventListener('click', e => {
  if (!e.target.closest('.display')) showPreferences(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.display')) showPreferences(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#preferences').hidden) {
    showPreferences(false);
    settings.focus();
  }
});

const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  const opening = menu.getAttribute('aria-expanded') !== 'true';
  toggleMenu(opening);
  if (opening && !event.detail) $('#nav a').focus({ preventScroll: true });
});
matchMedia('(max-width: 1040px)').addEventListener('change', () => toggleMenu(false));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggleMenu(false);
});
const sections = [...all('main section')];
const progress = $('.progress');
let currentSection;
let sectionTops = [], pageHeight = 0;
// Measure when the layout changes, before writing any progress styles.
function measureSections() {
  const y = scrollY;
  sectionTops = sections.map(section => section.getBoundingClientRect().top + y);
  pageHeight = root.scrollHeight;
  updateSection();
}
function updateSection() {
  const y = scrollY, viewport = innerHeight;
  const marker = y + viewport * .42;
  let index = sections.length - 1;
  while (index >= 0 && sectionTops[index] >= marker) index--;
  const active = sections[index];
  progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / Math.max(1,pageHeight - viewport))) + ')';
  if (active === currentSection) return;
  currentSection = active;
  for (const link of all('nav a')) {
    if (link.hash === '#' + active?.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateSection, {passive: true});
const sectionSizes = new ResizeObserver(measureSections);
sectionSizes.observe(document.body);
sections.forEach(section => sectionSizes.observe(section));
window.addEventListener('resize', updateSection, { passive: true });
const views = [...all('.pane')];
// Old bookmarks still lead to the renamed Workbench.
if (location.hash === '#lab') history.replaceState(history.state, '', '#workbench');
function workbench() {
  const hash = location.hash;
  const chosen = hash === '#workbench' ? views[0] : views.find(item => '#' + item.id === hash);
  if (!chosen) return;
  views.forEach(item => item.hidden = item !== chosen);
  all('#workbench .filters a').forEach(link => {
    if (link.hash === '#' + chosen.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  $('#workbench').scrollIntoView({block:'start'});
}
workbench();
// A direct fragment link targets the pane below its heading and tab controls.
// Align the whole Workbench after the browser's initial fragment jump.
window.addEventListener('load', () => {
  if (views.some(view => '#' + view.id === location.hash)) {
    $('#workbench').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}, { once: true });
window.addEventListener('hashchange', workbench);

function goToSection(id) {
  const hash = '#' + id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  if (id === 'workbench' || views.some(view => view.id === id)) workbench();
  else document.getElementById(id).scrollIntoView({block:'start'});
}
all('#workbench .filters a, nav a[href="#workbench"]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goToSection(link.hash.slice(1));
  });
});
const toolsPanel = $('#tools');
for (const [name, path] of Object.entries(tools)) {
  const item = document.createElement('div');
  item.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  item.append(name);
  toolsPanel.append(item);
}
const python = document.createElement('pre');
python.textContent = pythonArt.join('\n');
$('.python').append(python);
// The cutout supplies both the sketch and the ASCII silhouette. Sample
// alpha separately so pale clothing and glasses survive the conversion.
const sketch = $('.portrait img');
const asciiCanvas = $('.portrait canvas');
const asciiPen = asciiCanvas.getContext('2d');
function tintSketch() {
  asciiPen.save();
  asciiPen.globalCompositeOperation = 'source-in';
  asciiPen.fillStyle = getComputedStyle(root).getPropertyValue('--accent');
  asciiPen.fillRect(0, 0, asciiCanvas.width, asciiCanvas.height);
  asciiPen.restore();
}
async function sketchText() {
  await document.fonts.load('16px Plex');
  const cols = 156, rows = 130;
  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const pen = sample.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(sketch, 0, 0, cols, rows);
  const pixels = pen.getImageData(0, 0, cols, rows).data;
  const w = asciiCanvas.width / cols, h = asciiCanvas.height / rows;
  const ramp = ':.+=x*%#@';
  asciiPen.font = 'bold 16px Plex, monospace';
  asciiPen.textAlign = 'center';
  asciiPen.textBaseline = 'middle';
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3] / 255;
    if (alpha < .08) continue;
    const light = pixels[i] / 255;
    const x = (i / 4 % cols) * w;
    const y = Math.floor(i / 4 / cols) * h;
    // A faint tone under each glyph keeps fine features readable at 1x.
    asciiPen.globalAlpha = alpha * light * light * .26;
    asciiPen.fillRect(x, y, w, h);
    asciiPen.globalAlpha = alpha * (.28 + .72 * light);
    asciiPen.fillText(ramp[Math.round(light * (ramp.length - 1))], x + w / 2, y + h / 2);
  }
  asciiPen.globalAlpha = 1;
  tintSketch();
  new MutationObserver(tintSketch).observe(root, { attributes:true, attributeFilter:['data-theme'] });
}
if (sketch.complete && sketch.naturalWidth) sketchText();
else sketch.addEventListener('load', sketchText, {once:true});
all('.portrait, .headshot').forEach(toggle => toggle.addEventListener('click', event => {
  const button = event.currentTarget;
  const pressed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', pressed);
  if (button.matches('.portrait')) $('.portrait-mode').textContent = pressed ? '[ Sketch ]' : '[ ASCII ]';
}));

const proof = $('#proof');
const credentials = [...all('.proofs a')];
let currentProof;
all('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const group = button.dataset.filter;
    all('[data-filter]').forEach(item => item.setAttribute('aria-pressed', item === button));
    credentials.forEach(item => item.hidden = group !== 'all' && item.dataset.group !== group);
  });
});
function showProof(item) {
  currentProof = item;
  const title = [...item.children].map(node => node.textContent).join(' · ');
  $('#proof-title').textContent = item.href.endsWith('/ai-engineer.webp') ? title + ' · Original certificate' : title;
  $('#proof img').alt = 'Krishna Gelra · ' + title;
  $('#proof img').src = item.href;
  $('#proof a').href = item.href;
  if (!proof.open) proof.showModal();
}
function changeProof(direction) {
  const shown = credentials.filter(item => !item.hidden);
  showProof(shown[(shown.indexOf(currentProof) + direction + shown.length) % shown.length]);
}
credentials.forEach(item => {
  item.setAttribute('aria-haspopup', 'dialog');
  item.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showProof(item);
  });
});
all('.proof-actions button').forEach((button, index) => button.addEventListener('click', () => changeProof(index ? 1 : -1)));
proof.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') changeProof(-1);
  if (event.key === 'ArrowRight') changeProof(1);
});

$('#inspect').addEventListener('click', () => $('#risk').showModal());
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

// This is a portfolio command palette. Commands only operate on this page.
const terminal = $('#terminal');
const line = $('#line');
const historyBox = $('#history');
const commands = [];
let position = 0;
const destinations = [...all('main section, .pane, #scene')].map(element => element.id);
function showHelp() {
  const guide = document.createElement('dl');
  guide.className = 'command-guide';
  const groups = [
    ['Sections', destinations.filter(id => !views.some(view => view.id === id))],
    ['Tabs', views.map(view => view.id)],
    ['Display', ['theme green|blue|red|mono', 'rain']],
    ['Terminal', ['help', 'whoami', 'clear', 'exit']]
  ];
  for (const [label, items] of groups) {
    const title = document.createElement('dt');
    title.textContent = label;
    const list = document.createElement('dd');
    for (const command of items) {
      const item = document.createElement('span');
      item.textContent = command;
      list.append(item);
    }
    guide.append(title, list);
  }
  historyBox.append(guide);
  historyBox.scrollTop = historyBox.scrollHeight;
}
let draft = '';
function log(text) {
  const row = document.createElement('div');
  row.textContent = text;
  historyBox.append(row);
  historyBox.scrollTop = historyBox.scrollHeight;
}
showHelp();
function openTerminal() {
  toggleMenu(false);
  terminal.showModal();
  line.focus();
}
let rainTrigger;
function toggleRain(full) {
  if (full) {
    rainTrigger = $('#preferences').contains(document.activeElement) ? settings : document.activeElement;
    showPreferences(false);
  }
  document.body.classList.toggle('rain-only', full);
  $('#rain-controls').hidden = !full;
  if (!full) rainName = null;
  if (full) $('#leave-rain').focus();
  else rainTrigger?.focus({ preventScroll: true });
  paint();
}
function execute(input) {
  const typed = input.trim().toLowerCase().replace(/^\$\s*/, '').replace(/\s+/g, ' ');
  let command = typed;
  if (typed === 'who am i') command = 'whoami';
  if (/^(?:ls|who) projects\/?$/.test(typed)) command = 'projects';
  if (typed === 'seen') command = 'scene';
  line.value = '';
  if (!command) return;
  commands.push(typed);
  position = commands.length;
  draft = '';
  log('$ ' + typed);
  if (destinations.includes(command)) {
    terminal.close();
    goToSection(command);
  } else if (command === 'help') showHelp();
  else if (command === 'whoami') log('Krishna Gelra / @KrishnaG-101\nForward Deployed Data & AI Engineer\nFounder of GRID Community · Mentor');
  else if (command === 'clear') {
    historyBox.replaceChildren();
    showHelp();
    historyBox.scrollTop = 0;
  }
  else if (command === 'exit') terminal.close();
  else if (command === 'rain') {
    terminal.close();
    toggleRain(true);
  } else if (/^theme (green|blue|red|mono)$/.test(command)) chooseTheme(command.split(' ')[1]);
  else log('Unknown command. Type help for options.');
  if (terminal.open) line.focus();
}
all('[data-terminal]').forEach(button => button.addEventListener('click', openTerminal));
$('#leave-rain').addEventListener('click', () => toggleRain(false));
$('#watch-rain').addEventListener('click', () => toggleRain(true));
$('#command').addEventListener('submit', event => {
  event.preventDefault();
  execute(line.value);
});
all('.shortcuts button').forEach(button => button.addEventListener('click', () => execute(button.textContent)));
line.addEventListener('keydown', event => {
  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  if (position === commands.length) draft = line.value;
  position = Math.max(0, Math.min(commands.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
  line.value = commands[position] ?? draft;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (rainMode()) toggleRain(false);
    if (menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menu.focus();
    }
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !rainMode() && !$('dialog[open]')) {
    event.preventDefault();
    openTerminal();
  }
});
