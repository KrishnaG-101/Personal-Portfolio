// Draw the cabinet once as a light map. Each small cell becomes a printed
// character whose weight depends on the light falling on that surface.
function makeComputer(canvas) {
  const display = canvas.getContext('2d');
  const light = document.createElement('canvas');
  light.width = 600;
  light.height = 540;
  const pen = light.getContext('2d', { willReadFrequently: true });
  const gray = value => 'rgb(' + [value, value, value].join(',') + ')';

  function shape(value, edge, width = 3) {
    pen.fillStyle = gray(value);
    pen.fill();
    if (edge !== undefined) {
      pen.lineWidth = width;
      pen.strokeStyle = gray(edge);
      pen.stroke();
    }
  }

  function box(x, y, w, h, radius, value, edge, width) {
    pen.beginPath();
    pen.roundRect(x, y, w, h, radius);
    shape(value, edge, width);
  }

  function polygon(points, value, edge, width) {
    pen.beginPath();
    for (const [x, y] of points) pen.lineTo(x, y);
    pen.closePath();
    shape(value, edge, width);
  }

  function face(x, y, draw) {
    pen.save();
    pen.transform(1, 0.088, 0, 1, x, y);
    draw();
    pen.restore();
  }

  function wire(start, curves) {
    pen.beginPath();
    pen.moveTo(...start);
    for (const curve of curves) pen.bezierCurveTo(...curve);
    pen.strokeStyle = gray(168);
    pen.lineWidth = 5;
    pen.stroke();
  }

  wire([435, 342], [[560, 310, 611, 381, 526, 393], [451, 403, 456, 423, 467, 442]]);
  wire([122, 381], [[27, 354, 14, 403, 135, 421]]);

  // System unit, with a recessed floppy drive and front vents.
  polygon([[103, 328], [206, 280], [531, 308], [425, 357]], 141, 205);
  polygon([[425, 357], [531, 308], [531, 375], [425, 425]], 52, 128);
  for (let x = 443; x < 520; x += 8) {
    box(x, 364 - (x - 443) * .46, 4, 34, 1, 12);
  }
  face(103, 328, () => {
    box(3, 8, 318, 65, 5, 38, 112);
    box(0, 0, 323, 64, 6, 119, 220, 4);
    box(7, 7, 309, 49, 3, 93, 42);
    box(17, 14, 30, 28, 2, 25, 177);
    box(24, 20, 16, 15, 1, 232);
    for (let x = 60; x < 147; x += 8) box(x, 13, 4, 34, 1, 6);
    box(170, 12, 135, 37, 3, 54, 192);
    box(181, 21, 115, 10, 1, 7);
    box(271, 35, 24, 7, 1, 170);
    box(182, 36, 10, 5, 1, 252);
  });

  // Stand, rear cover and vent slots.
  face(137, 300, () => {
    box(0, 0, 264, 34, 5, 45, 109);
    box(5, 18, 253, 8, 2, 102);
  });
  polygon([[397, 85], [497, 39], [521, 53], [518, 268], [495, 288], [397, 340]], 62, 116);
  polygon([[465, 73], [507, 56], [505, 269], [465, 290]], 35, 97);
  for (let y = 92; y < 275; y += 10) {
    polygon([[458, y], [510, y-23], [510, y-18], [458, y+5]], 5);
  }
  polygon([[101, 66], [196, 17], [218, 14], [501, 38], [515, 50], [415, 98]], 157, 224);
  for (let i = 0; i < 23; i++) {
    let x = 206 + i * 10;
    let y = 30 + i * .88;
    polygon([[x, y], [x+6, y], [x-35, y+21], [x-41, y+21]], 65);
  }
  polygon([[407, 91], [449, 73], [448, 315], [403, 340]], 95, 144);
  face(91, 63, () => {
    box(0, 0, 330, 250, 18, 153, 231, 5);
    box(6, 7, 317, 235, 14, 129, 178);
    box(18, 14, 294, 199, 23, 51, 210, 5);
    box(23, 20, 285, 188, 22, 18, 80);
    box(30, 26, 272, 175, 26, 1, 7);
    box(21, 221, 49, 13, 1, 28);
    for (let x = 26; x < 65; x += 7) box(x, 224, 3, 6, 0, 195);
    box(238, 223, 12, 6, 0, 255);
    box(264, 219, 30, 16, 2, 28, 67);
    box(268, 220, 22, 11, 1, 205);
  });

  // A sloping keyboard. Keys are individually projected onto the deck.
  polygon([[21, 481], [353, 512], [413, 455], [413, 471], [353, 530], [21, 499]], 72, 140);
  pen.save();
  pen.transform(1, .095, -.94, 1, 88, 409);
  box(0, 0, 330, 72, 4, 112, 199, 4);
  box(7, 6, 316, 60, 2, 13);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 18; col++) {
      const x = 10 + col * 17 + (row % 2) * 4;
      const y = 7 + row * 12;
      if (row === 4 && col > 3 && col < 10) continue;
      const w = row === 4 && col === 3 ? 116 : 14;
      box(x, y + 3, w, 9, 1, 66);
      box(x, y, w, 8, 1, 200);
    }
  }
  pen.restore();
  pen.save();
  pen.transform(1, .11, -.54, 1, 451, 433);
  box(0, 7, 60, 67, 15, 57, 150);
  box(0, 0, 60, 64, 15, 153, 223);
  box(0, 26, 60, 4, 0, 13);
  box(28, 0, 4, 29, 0, 13);
  pen.restore();

  const data = pen.getImageData(0, 0, light.width, light.height).data;
  const characters = [' ', '.', ':', '-', '=', '+', '*', 'x', 'o', '0', 'X', '8', '#', '%', '@', 'M'];
  const glyphs = [];
  let seed = 37;
  for (let y = 3; y < light.height; y += 6) {
    for (let x = 2; x < light.width; x += 4) {
      let sum = 0;
      for (let offset = -2; offset <= 2; offset++) {
        sum += data[(x + (y + offset) * light.width) * 4];
      }
      const value = sum / 5;
      if (value < 7) continue;
      seed = seed * 16807 % 2147483647;
      const noise = seed / 2147483647;
      const ink = Math.min(1, (value / 208) ** .75 * (.73 + .55 * noise));
      const index = Math.min(15, Math.floor(ink * 12 + noise * 4));
      glyphs.push({ x, y, char: characters[index], ink });
    }
  }

  const frame = document.createElement('canvas');
  frame.width = canvas.width;
  frame.height = canvas.height;
  const art = frame.getContext('2d');
  let color, lastExpression;
  function tint(accent) {
    color = accent;
    lastExpression = null;
    art.setTransform(2, 0, 0, 2, 0, 0);
    art.clearRect(0, 0, 600, 540);
    art.font = 'bold 7.7px monospace';
    art.textAlign = 'center';
    art.textBaseline = 'middle';
    for (const glyph of glyphs) {
      art.globalAlpha = .44 + glyph.ink * .56;
      art.fillStyle = glyph.ink > .97 ? '#f5fff9' : accent;
      art.fillText(glyph.char, glyph.x, glyph.y);
    }
  }

  function draw(seconds, awake, signal = 0) {
    const blink = seconds % 4.7 > 4.53;
    const command = '$ ls projects/';
    const count = Math.floor(signal * command.length);
    const expression = count ? 'command' + count : awake ? 'awake' : blink ? 'blink' : 'idle';
    if (lastExpression === expression) return;
    lastExpression = expression;
    display.setTransform(1, 0, 0, 1, 0, 0);
    display.clearRect(0, 0, canvas.width, canvas.height);
    display.drawImage(frame, 0, 0);
    display.setTransform(2, .176, 0, 2, 182, 126);
    display.fillStyle = color;
    display.globalAlpha = .08;
    for (let y = 36; y < 195; y += 4) display.fillRect(46, y, 238, 1);
    display.globalAlpha = 1;
    display.shadowBlur = 22;
    display.shadowColor = color;
    if (count) {
      display.font = 'bold 21px monospace';
      display.fillText(command.slice(0, count), 65, 118);
      display.fillRect(66 + count * 12.65, 122, 10, 3);
      display.shadowBlur = 0;
      return;
    }
    for (const x of [116, 198]) {
      if (awake) {
        display.fillRect(x - 6, 78, 27, 9);
        display.fillRect(x - 12, 87, 9, 10);
        display.fillRect(x + 18, 87, 9, 10);
      } else {
        display.fillRect(x, blink ? 96 : 72, 16, blink ? 6 : 32);
      }
    }
    display.fillRect(110, 124, 12, 14);
    display.fillRect(208, 124, 12, 14);
    display.fillRect(122, 138, 14, 11);
    display.fillRect(194, 138, 14, 11);
    display.fillRect(136, 149, 58, 10);
    display.shadowBlur = 0;
    display.globalAlpha = .11;
    display.fillStyle = '#000';
    for (let y = 62; y < 177; y += 4) display.fillRect(80, y, 170, 1);
    display.globalAlpha = 1;
  }
  return { tint, draw };
}
