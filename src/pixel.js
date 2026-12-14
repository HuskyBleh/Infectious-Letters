// Crisp 5x7 bitmap pixel font and 2D pixel-art sprite helpers for 640x360 canvas

const GLYPHS = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01110','10001','10000','10111','10001','10001','01110'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['01110','00100','00100','00100','00100','00100','01110'],
  J: ['00111','00010','00010','00010','10010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','11011','10001'],
  X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'],
  Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10011','10101','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00110','01000','10000','11111'],
  '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['01110','10000','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00001','01110'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '?': ['01110','10001','00001','00110','00100','00000','00100'],
  ':': ['00000','00100','00100','00000','00100','00100','00000'],
  '.': ['00000','00000','00000','00000','00000','00100','00100'],
  ',': ['00000','00000','00000','00000','00100','00100','01000'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '+': ['00000','00100','00100','11111','00100','00100','00000'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  '(': ['00010','00100','01000','01000','01000','00100','00010'],
  ')': ['01000','00100','00010','00010','00010','00100','01000'],
  '>': ['01000','00100','00010','00001','00010','00100','01000'],
  '<': ['00010','00100','01000','10000','01000','00100','00010'],
  '=': ['00000','00000','11111','00000','11111','00000','00000'],
  '[': ['01110','01000','01000','01000','01000','01000','01110'],
  ']': ['01110','00010','00010','00010','00010','00010','01110'],
  '*': ['00100','10101','01110','11111','01110','10101','00100'],
  '^': ['00100','01010','10001','00000','00000','00000','00000'],
  '✓': ['00000','00001','00010','10100','01000','00000','00000'],
  '×': ['00000','10001','01010','00100','01010','10001','00000'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000']
};

export function measureText(text, scale = 1, spacing = 1) {
  if (!text) return 0;
  return text.length * (5 * scale + spacing) - spacing;
}

export function drawText(ctx, text, x, y, color = '#ffffff', scale = 1, shadowColor = null, align = 'left') {
  const str = String(text).toUpperCase();
  const spacing = scale;
  const totalW = measureText(str, scale, spacing);
  let startX = Math.round(x);
  if (align === 'center') startX = Math.round(x - totalW / 2);
  else if (align === 'right') startX = Math.round(x - totalW);
  const startY = Math.round(y);

  const drawPass = (ox, oy, col) => {
    ctx.fillStyle = col;
    let cx = startX + ox;
    for (let i = 0; i < str.length; i++) {
      const glyph = GLYPHS[str[i]] || GLYPHS[' '];
      for (let r = 0; r < 7; r++) {
        const row = glyph[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') {
            ctx.fillRect(cx + c * scale, startY + oy + r * scale, scale, scale);
          }
        }
      }
      cx += 5 * scale + spacing;
    }
  };

  if (shadowColor) {
    drawPass(scale, scale, shadowColor);
  }
  drawPass(0, 0, color);
}

// 11x15 pixel-art mouse cursor bitmap (0=transparent, 1=outline, 2=fill, 3=highlight)
const CURSOR_SPRITE = [
  '10000000000',
  '11000000000',
  '13100000000',
  '13210000000',
  '13221000000',
  '13222100000',
  '13222210000',
  '13222221000',
  '13222222100',
  '13222111110',
  '12212100000',
  '12101210000',
  '11001210000',
  '00000121000',
  '00000110000',
];

export function drawPixelCursor(ctx, x, y, fillColor, highlightColor, label = '') {
  const rx = Math.round(x);
  const ry = Math.round(y);

  // Subtle drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for (let r = 0; r < CURSOR_SPRITE.length; r++) {
    for (let c = 0; c < CURSOR_SPRITE[r].length; c++) {
      if (CURSOR_SPRITE[r][c] !== '0') {
        ctx.fillRect(rx + c + 1, ry + r + 1, 1, 1);
      }
    }
  }

  for (let r = 0; r < CURSOR_SPRITE.length; r++) {
    const row = CURSOR_SPRITE[r];
    for (let c = 0; c < row.length; c++) {
      const p = row[c];
      if (p === '0') continue;
      if (p === '1') ctx.fillStyle = '#0c0e17';
      else if (p === '2') ctx.fillStyle = fillColor;
      else if (p === '3') ctx.fillStyle = highlightColor;
      ctx.fillRect(rx + c, ry + r, 1, 1);
    }
  }

  if (label) {
    const tagX = rx + 9;
    const tagY = ry + 11;
    const w = measureText(label, 1) + 4;
    ctx.fillStyle = '#0c0e17';
    ctx.fillRect(tagX, tagY, w, 9);
    ctx.fillStyle = fillColor;
    ctx.fillRect(tagX + 1, tagY + 1, w - 2, 7);
    drawText(ctx, label, tagX + 2, tagY + 1, '#0c0e17', 1);
  }
}

export function drawBevelBox(ctx, x, y, w, h, bg, light, dark, border = '#0b0d15') {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = border;
  ctx.fillRect(rx, ry, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(rx + 1, ry + 1, w - 2, h - 2);
  // Top & left highlight
  ctx.fillStyle = light;
  ctx.fillRect(rx + 1, ry + 1, w - 2, 1);
  ctx.fillRect(rx + 1, ry + 1, 1, h - 2);
  // Bottom & right shadow
  ctx.fillStyle = dark;
  ctx.fillRect(rx + 1, ry + h - 2, w - 2, 1);
  ctx.fillRect(rx + w - 2, ry + 1, 1, h - 2);
}

export function drawLetterTile(ctx, x, y, size, tile, state = 'normal') {
  const rx = Math.round(x);
  const ry = Math.round(y);

  let bg = '#efe4c4';
  let light = '#fff8e3';
  let dark = '#b8a378';
  let border = '#141824';
  let textCol = '#1c1926';

  if (state === 'valid') {
    bg = '#d9ffcf';
    light = '#f4fff0';
    dark = '#78c973';
    border = '#20592a';
  } else if (state === 'invalid') {
    bg = '#ffd2d2';
    light = '#fff0f0';
    dark = '#d46363';
    border = '#781d25';
  } else if (state === 'isolated') {
    bg = '#ffefc2';
    light = '#fff9e6';
    dark = '#d6a44b';
    border = '#6e4e15';
  } else if (state === 'infected' || tile.infected) {
    bg = '#caff70';
    light = '#ebffc2';
    dark = '#77b82a';
    border = '#264d0a';
  } else if (state === 'hazard') {
    bg = '#8cff3b';
    light = '#dcff99';
    dark = '#3b8c14';
    border = '#112904';
    textCol = '#0b1a04';
  }

  drawBevelBox(ctx, rx, ry, size, size, bg, light, dark, border);

  const letterX = rx + Math.floor((size - 5) / 2);
  const letterY = ry + Math.floor((size - 7) / 2);
  drawText(ctx, tile.letter, letterX, letterY, textCol, 1);

  // Small biohazard dot on newly infected tiles
  if (tile.infected && state !== 'hazard') {
    ctx.fillStyle = '#33a81e';
    ctx.fillRect(rx + size - 4, ry + 2, 2, 2);
  }
}

// 9x9 Pixel Shield Icon
const SHIELD_ICON = [
  '011111110',
  '122222221',
  '123322221',
  '123222221',
  '122222221',
  '012222210',
  '012222210',
  '001222100',
  '000111000',
];

export function drawShieldIcon(ctx, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < SHIELD_ICON.length; r++) {
    for (let c = 0; c < SHIELD_ICON[r].length; c++) {
      const p = SHIELD_ICON[r][c];
      if (p === '0') continue;
      if (p === '1') ctx.fillStyle = '#0e3352';
      else if (p === '2') ctx.fillStyle = '#39c6ff';
      else ctx.fillStyle = '#ccf4ff';
      ctx.fillRect(rx + c, ry + r, 1, 1);
    }
  }
}

// 9x9 Pixel Biohazard / Virus Icon
const VIRUS_ICON = [
  '001010100',
  '012121210',
  '122222221',
  '012323210',
  '122222221',
  '012232210',
  '122222221',
  '012121210',
  '001010100',
];

export function drawVirusIcon(ctx, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < VIRUS_ICON.length; r++) {
    for (let c = 0; c < VIRUS_ICON[r].length; c++) {
      const p = VIRUS_ICON[r][c];
      if (p === '0') continue;
      if (p === '1') ctx.fillStyle = '#183b07';
      else if (p === '2') ctx.fillStyle = '#7dff3b';
      else ctx.fillStyle = '#e5ffba';
      ctx.fillRect(rx + c, ry + r, 1, 1);
    }
  }
}
