// All eight ascii.rest pieces use the same four dot weights.
const weights = { ' ': 0, '·': 1, '•': 2, '●': 3 };

// Rasterize each possible palette/weight pair once at the displayed resolution.
function makeAtlas(size, { palette, ground }) {
  const count = palette.length * 4;
  const atlas = typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(count * size, size) : document.createElement('canvas');
  atlas.width = count * size;
  atlas.height = size;
  const ink = atlas.getContext('2d', { alpha: false, willReadFrequently: true });
  ink.fillStyle = ground;
  ink.fillRect(0, 0, atlas.width, size);
  palette.forEach((color, index) => {
    ink.fillStyle = color;
    [1.05, 2.25, 3.65].forEach((radius, level) => {
      ink.beginPath();
      ink.arc((4 * index + level + 1.5) * size, size / 2, radius * size / 8, 0, Math.PI * 2);
      ink.fill();
    });
  });
  const pixels = new Uint32Array(ink.getImageData(0, 0, atlas.width, size).data.buffer);
  const packed = new Uint32Array(pixels.length);
  for (let tile = 0; tile < count; tile++) {
    for (let y = 0; y < size; y++) {
      const start = y * atlas.width + tile * size;
      packed.set(pixels.subarray(start, start + size), (tile * size + y) * size);
    }
  }
  return packed;
}

function renderer(canvas, piece) {
  const { cols, rows, fps } = piece.meta;
  const context = canvas.getContext('2d', { alpha: false });
  const simulate = piece.default();
  const color = new Uint8Array(cols * rows);
  const previous = new Uint8Array(color.length);
  let atlas, pixels, frame, size, timer, last, seconds = 0;

  function render() {
    const frameText = simulate(seconds, { color });
    // Use one persistent pixel buffer and submit the completed frame once.
    // The text frame contains one newline between rows. Skip separators
    // directly without splitting the frame into 20,000 strings.
    for (let cell = 0, i = 0; cell < color.length; cell++, i++) {
      if (frameText[i] === '\n') i++;
      const dot = weights[frameText[i]];
      const tile = dot ? color[cell] * 4 + dot : 0;
      if (tile === previous[cell]) continue;
      previous[cell] = tile;
      let src = tile * size * size;
      let dest = (cell % cols) * size + Math.floor(cell / cols) * size * frame.width;
      for (let row = 0; row < size; row++, dest += frame.width) {
        for (let x = 0; x < size; x++) pixels[dest + x] = atlas[src++];
      }
    }
    context.putImageData(frame, 0, 0);
  }
  function tick() {
    const start = performance.now();
    seconds += Math.min(.2, (start - last) / 1000);
    last = start;
    render();
    timer = setTimeout(tick, Math.max(4, 1000 / fps - (performance.now() - start)));
  }
  return ({ resolution, running }) => {
    clearTimeout(timer);
    if (resolution !== size) {
      size = resolution;
      canvas.width = cols * size;
      canvas.height = rows * size;
      frame = context.createImageData(canvas.width, canvas.height);
      pixels = new Uint32Array(frame.data.buffer);
      previous.fill(255);
      atlas = makeAtlas(size, piece.meta);
      render();
    }
    if (running) {
      last = performance.now();
      timer = setTimeout(tick, 1000 / fps);
    }
  };
}

// Keep one simulation alive. Out-of-order imports cannot replace a newer pick.
export function createGallery(canvas, notify) {
  let current, draw, latest;
  return state => {
    latest = state;
    if (current === state.slug) {
      draw?.(state);
      return;
    }
    if (draw) draw({ ...state, running: false });
    draw = null;
    current = state.slug;
    import('./scenes/' + current + '.js').then(piece => {
      if (current !== state.slug || draw) return;
      draw = renderer(canvas, piece);
      draw(latest);
      notify({ slug: current, ground: piece.meta.ground });
    }).catch(() => {
      if (current === state.slug) notify({ slug: current, failed: true });
    });
  };
}

if (typeof document === 'undefined') {
  let update;
  self.onmessage = ({ data }) => {
    if (data.canvas) update = createGallery(data.canvas, msg => self.postMessage(msg));
    update(data);
  };
}
