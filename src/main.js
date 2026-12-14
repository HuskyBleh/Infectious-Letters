import { audio } from './audio.js?v=2';
import {
  DIFFICULTIES,
  GAME_H,
  GAME_W,
  GRID_COLS,
  GRID_ROWS,
  GameEngine,
  PLAYER_QTE_KEYS,
  QUAD_H,
  QUAD_W,
  START_TILES,
  TILE_SIZE,
  TOP_BAR_H,
  getRackTileRect,
} from './engine.js?v=2';
import {
  drawBevelBox,
  drawLetterTile,
  drawPixelCursor,
  drawShieldIcon,
  drawText,
  drawVirusIcon,
} from './pixel.js?v=2';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

let screen = 'menu'; // 'menu' | 'howto' | 'playing'
let menuPlayers = 4;
let menuDiff = 'normal';
let menuShield = 4;
let engine = null;

let pointer = { x: GAME_W / 2, y: GAME_H / 2, inside: false, down: false };
let lastTime = performance.now();

function toGameCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * GAME_W;
  const y = ((clientY - rect.top) / rect.height) * GAME_H;
  return {
    x: Math.max(0, Math.min(GAME_W - 1, x)),
    y: Math.max(0, Math.min(GAME_H - 1, y)),
  };
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Menu hitboxes
const MENU_BTNS = {
  players: [
    { val: 2, label: '2P', x: 184, y: 112, w: 80, h: 22 },
    { val: 3, label: '3P', x: 280, y: 112, w: 80, h: 22 },
    { val: 4, label: '4P', x: 376, y: 112, w: 80, h: 22 },
  ],
  diffs: [
    { val: 'chill', label: 'CHILL', x: 184, y: 158, w: 80, h: 22 },
    { val: 'normal', label: 'NORMAL', x: 280, y: 158, w: 80, h: 22 },
    { val: 'chaotic', label: 'CHAOTIC', x: 376, y: 158, w: 80, h: 22 },
  ],
  shields: [
    { val: 3, label: '3 SEC', x: 184, y: 204, w: 80, h: 22 },
    { val: 4, label: '4 SEC', x: 280, y: 204, w: 80, h: 22 },
    { val: 5, label: '5 SEC', x: 376, y: 204, w: 80, h: 22 },
  ],
  start: { x: 210, y: 242, w: 220, h: 30 },
  howto: { x: 240, y: 280, w: 160, h: 22 },
  howtoBack: { x: 240, y: 314, w: 160, h: 24 },
};

function startGame() {
  engine = new GameEngine({
    playerCount: menuPlayers,
    difficulty: menuDiff,
    shieldTime: menuShield,
  });
  screen = 'playing';
  audio.click();
}

function getTopBarButtons() {
  if (!engine) return [];
  const btns = [];
  let sx = 248;
  for (let i = 0; i < engine.players.length; i++) {
    btns.push({ kind: 'seat', id: i, x: sx, y: 2, w: 24, h: 14 });
    sx += 27;
  }
  btns.push({ kind: 'sfx', x: GAME_W - 102, y: 2, w: 48, h: 14 });
  btns.push({ kind: 'menu', x: GAME_W - 50, y: 2, w: 44, h: 14 });
  return btns;
}

function getWinButtons() {
  return {
    again: { x: 196, y: 218, w: 118, h: 26 },
    menu: { x: 326, y: 218, w: 118, h: 26 },
  };
}

canvas.addEventListener('mousemove', (e) => {
  const pos = toGameCoords(e.clientX, e.clientY);
  pointer.x = pos.x;
  pointer.y = pos.y;
  pointer.inside = true;
  if (screen === 'playing' && engine) {
    engine.onPointerMove(pos.x, pos.y);
  }
});

canvas.addEventListener('mouseleave', () => {
  pointer.inside = false;
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  audio.init();
  const pos = toGameCoords(e.clientX, e.clientY);
  pointer.x = pos.x;
  pointer.y = pos.y;
  pointer.down = true;

  if (screen === 'menu') {
    for (const b of MENU_BTNS.players) {
      if (pointInRect(pos.x, pos.y, b)) {
        menuPlayers = b.val;
        audio.click();
        return;
      }
    }
    for (const b of MENU_BTNS.diffs) {
      if (pointInRect(pos.x, pos.y, b)) {
        menuDiff = b.val;
        audio.click();
        return;
      }
    }
    for (const b of MENU_BTNS.shields) {
      if (pointInRect(pos.x, pos.y, b)) {
        menuShield = b.val;
        audio.click();
        return;
      }
    }
    if (pointInRect(pos.x, pos.y, MENU_BTNS.start)) {
      startGame();
      return;
    }
    if (pointInRect(pos.x, pos.y, MENU_BTNS.howto)) {
      screen = 'howto';
      audio.click();
      return;
    }
    return;
  }

  if (screen === 'howto') {
    if (pointInRect(pos.x, pos.y, MENU_BTNS.howtoBack)) {
      screen = 'menu';
      audio.click();
    }
    return;
  }

  if (screen === 'playing' && engine) {
    // Check top bar buttons first
    if (pos.y < TOP_BAR_H) {
      for (const b of getTopBarButtons()) {
        if (pointInRect(pos.x, pos.y, b)) {
          if (b.kind === 'seat') {
            // Switch control to that seat (previous seat becomes AI)
            const prevId = engine.controlledPlayerId;
            if (prevId !== b.id) {
              engine.setSeatAI(prevId, true);
              engine.switchControlledSeat(b.id);
              audio.click();
            }
          } else if (b.kind === 'sfx') {
            audio.muted = !audio.muted;
            if (!audio.muted) audio.click();
          } else if (b.kind === 'menu') {
            screen = 'menu';
            audio.click();
          }
          return;
        }
      }
      return;
    }

    // Check victory overlay buttons
    if (engine.winner) {
      const wb = getWinButtons();
      if (pointInRect(pos.x, pos.y, wb.again)) {
        startGame();
        return;
      }
      if (pointInRect(pos.x, pos.y, wb.menu)) {
        screen = 'menu';
        audio.click();
        return;
      }
      return;
    }

    engine.onPointerDown(pos.x, pos.y);
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  pointer.down = false;
  if (screen === 'playing' && engine && !engine.winner) {
    const pos = toGameCoords(e.clientX, e.clientY);
    engine.onPointerUp(pos.x, pos.y);
  }
});

// Prevent context menu on right click
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// Keyboard input for QTE dodging (P1: Q/A/Z, P2: W/S/X, P3: E/D/C, P4: R/F/V)
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (screen === 'playing' && engine && !engine.winner) {
    audio.init();
    engine.handleGlobalKeyDown(e.key);
  }
});

// --- RENDERING ---

function drawBackgroundGrid(nowSec) {
  ctx.fillStyle = '#0d101c';
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  // Subtle retro pixel lab dots
  ctx.fillStyle = '#171d30';
  for (let y = 8; y < GAME_H; y += 16) {
    for (let x = 8; x < GAME_W; x += 16) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawMenu(nowSec) {
  drawBackgroundGrid(nowSec);

  // Decorative animated floating biohazard tiles in background
  const demoLetters = ['I', 'N', 'F', 'E', 'C', 'T'];
  for (let i = 0; i < demoLetters.length; i++) {
    const x = 44 + i * 102;
    const y = 30 + Math.round(Math.sin(nowSec * 2 + i) * 6);
    drawLetterTile(ctx, x, y, 16, { letter: demoLetters[i], infected: i % 2 === 1 }, i % 2 === 1 ? 'infected' : 'normal');
  }

  // Main panel
  drawBevelBox(ctx, 110, 36, 420, 286, '#14192b', '#2c3557', '#090c15', '#05070d');

  // Title banner
  drawVirusIcon(ctx, 134, 52);
  drawVirusIcon(ctx, 497, 52);
  drawText(ctx, 'INFECTIOUS LETTERS', GAME_W / 2, 48, '#8cff3b', 2, '#0b1a04', 'center');
  drawText(ctx, 'MULTIPLAYER ANAGRAM BATTLE (20 TILES)', GAME_W / 2, 72, '#7ad8ff', 1, '#09101c', 'center');

  // Player count selector
  drawText(ctx, 'PLAYERS ON SCREEN:', GAME_W / 2, 99, '#cfd8f0', 1, '#090c15', 'center');
  for (const b of MENU_BTNS.players) {
    const active = menuPlayers === b.val;
    const hover = pointInRect(pointer.x, pointer.y, b);
    drawBevelBox(
      ctx, b.x, b.y, b.w, b.h,
      active ? '#246b45' : hover ? '#242e4d' : '#1b2238',
      active ? '#58db8d' : '#3a466e',
      active ? '#133b25' : '#0f1424',
      active ? '#8cff3b' : '#090c15'
    );
    drawText(ctx, b.label, b.x + b.w / 2, b.y + 7, active ? '#ffffff' : '#9fb0d6', 1, '#080b12', 'center');
  }

  // Difficulty selector
  drawText(ctx, 'PACE / QTE SPEED:', GAME_W / 2, 145, '#cfd8f0', 1, '#090c15', 'center');
  for (const b of MENU_BTNS.diffs) {
    const active = menuDiff === b.val;
    const hover = pointInRect(pointer.x, posY(pointer), b);
    drawBevelBox(
      ctx, b.x, b.y, b.w, b.h,
      active ? '#6b491c' : hover ? '#242e4d' : '#1b2238',
      active ? '#ffd447' : '#3a466e',
      active ? '#3d280c' : '#0f1424',
      active ? '#ffd447' : '#090c15'
    );
    drawText(ctx, b.label, b.x + b.w / 2, b.y + 7, active ? '#ffffff' : '#9fb0d6', 1, '#080b12', 'center');
  }

  // Protection shield duration selector
  drawText(ctx, 'POST-ATTACK PROTECTION SHIELD:', GAME_W / 2, 191, '#cfd8f0', 1, '#090c15', 'center');
  for (const b of MENU_BTNS.shields) {
    const active = menuShield === b.val;
    const hover = pointInRect(pointer.x, pointer.y, b);
    drawBevelBox(
      ctx, b.x, b.y, b.w, b.h,
      active ? '#184b6b' : hover ? '#242e4d' : '#1b2238',
      active ? '#5ee2ff' : '#3a466e',
      active ? '#0d293b' : '#0f1424',
      active ? '#39c6ff' : '#090c15'
    );
    drawText(ctx, b.label, b.x + b.w / 2, b.y + 7, active ? '#ffffff' : '#9fb0d6', 1, '#080b12', 'center');
  }

  // Start button
  const sHover = pointInRect(pointer.x, pointer.y, MENU_BTNS.start);
  drawBevelBox(
    ctx,
    MENU_BTNS.start.x, MENU_BTNS.start.y, MENU_BTNS.start.w, MENU_BTNS.start.h,
    sHover ? '#37a33e' : '#26802d',
    '#8cff3b',
    '#144a18',
    '#071408'
  );
  drawText(ctx, 'START MATCH', GAME_W / 2, MENU_BTNS.start.y + 8, '#ffffff', 2, '#0a210c', 'center');

  // How to play button
  const hHover = pointInRect(pointer.x, pointer.y, MENU_BTNS.howto);
  drawBevelBox(
    ctx,
    MENU_BTNS.howto.x, MENU_BTNS.howto.y, MENU_BTNS.howto.w, MENU_BTNS.howto.h,
    hHover ? '#2a3559' : '#1d2540',
    '#4c5d94',
    '#101526',
    '#080b14'
  );
  drawText(ctx, 'HOW TO PLAY', GAME_W / 2, MENU_BTNS.howto.y + 7, '#b9caf2', 1, '#080b14', 'center');

  drawText(ctx, 'MOUSE TO BUILD & INFECT  |  KEYS TO DODGE QTE', GAME_W / 2, 336, '#6e7da6', 1, null, 'center');
}

function posY(p) {
  return p.y;
}

function drawHowTo(nowSec) {
  drawBackgroundGrid(nowSec);
  drawBevelBox(ctx, 64, 24, 512, 318, '#14192b', '#2c3557', '#090c15', '#05070d');
  drawText(ctx, 'HOW TO PLAY - INFECTIOUS LETTERS', GAME_W / 2, 38, '#8cff3b', 1, '#080b14', 'center');

  const lines = [
    ['1. BUILD A CROSSWORD (20 STARTING LETTERS)', '#38e8ff'],
    ['DRAG OR CLICK LETTERS FROM YOUR RACK ONTO YOUR GRID.', '#dbe4ff'],
    ['ALL WORDS MUST BE VALID ENGLISH (2+ LETTERS) & CONNECTED.', '#dbe4ff'],
    ['2. SPELL WORDS TO INFECT FOES!', '#8cff3b'],
    ['EVERY NEW WORD ARMS +1 INFECT! DRAG ANY RACK LETTER', '#dbe4ff'],
    ['ONTO ANOTHER PLAYER TO DUMP THAT LETTER ON THEM!', '#dbe4ff'],
    ['3. DODGE WITH KEYBOARD QTE (4 RANDOM KEYS)', '#ffd447'],
    ['PRESS YOUR 4 KEYS IN ORDER BEFORE TIME RUNS OUT!', '#dbe4ff'],
    ['P1: Q/A/Z   P2: W/S/X   P3: E/D/C   P4: R/F/V', '#fff1b8'],
    ['4. PROTECTION SHIELD & WINNING', '#d47bff'],
    ['EVERY ATTACK GRANTS 3-5S SHIELD AFTER IT RESOLVES.', '#dbe4ff'],
    ['FINISH ANY ACTIVE QTE WITH 0 LETTERS LEFT TO WIN!', '#ffffff'],
  ];

  let ly = 56;
  for (const [txt, col] of lines) {
    const isHeader = col !== '#dbe4ff' && col !== '#ffffff' && col !== '#fff1b8';
    drawText(ctx, txt, 84, ly, col, 1, '#080b14');
    ly += isHeader ? 14 : 17;
  }

  const b = MENU_BTNS.howtoBack;
  const hover = pointInRect(pointer.x, pointer.y, b);
  drawBevelBox(ctx, b.x, b.y, b.w, b.h, hover ? '#334270' : '#222c4d', '#586eb0', '#101526', '#070a12');
  drawText(ctx, 'BACK TO MENU', GAME_W / 2, b.y + 9, '#ffffff', 1, '#080b14', 'center');
}

function drawTopBar() {
  ctx.fillStyle = '#090c15';
  ctx.fillRect(0, 0, GAME_W, TOP_BAR_H);
  ctx.fillStyle = '#222b45';
  ctx.fillRect(0, TOP_BAR_H - 1, GAME_W, 1);

  drawVirusIcon(ctx, 5, 4);
  drawText(ctx, 'INFECTIOUS LETTERS', 18, 5, '#8cff3b', 1);

  const mins = Math.floor(engine.elapsed / 60);
  const secs = Math.floor(engine.elapsed % 60);
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  drawText(ctx, timeStr, 154, 5, '#b8c4e0', 1);

  drawText(ctx, 'CTRL:', 210, 5, '#7e8bb0', 1);

  for (const b of getTopBarButtons()) {
    const hover = pointInRect(pointer.x, pointer.y, b);
    if (b.kind === 'seat') {
      const p = engine.players[b.id];
      const active = engine.controlledPlayerId === b.id;
      drawBevelBox(
        ctx, b.x, b.y, b.w, b.h,
        active ? p.theme.dark : hover ? '#242d4a' : '#161c30',
        active ? p.theme.color : '#334066',
        '#0c101c',
        active ? p.theme.color : '#070910'
      );
      drawText(ctx, p.theme.name, b.x + b.w / 2, b.y + 3, active ? '#ffffff' : p.theme.color, 1, null, 'center');
    } else if (b.kind === 'sfx') {
      drawBevelBox(ctx, b.x, b.y, b.w, b.h, hover ? '#283252' : '#182036', '#415180', '#0c101c', '#070910');
      drawText(ctx, audio.muted ? 'SFX OFF' : 'SFX ON', b.x + b.w / 2, b.y + 3, audio.muted ? '#ff7585' : '#8cff3b', 1, null, 'center');
    } else if (b.kind === 'menu') {
      drawBevelBox(ctx, b.x, b.y, b.w, b.h, hover ? '#3d2838' : '#261a26', '#694058', '#120b12', '#070910');
      drawText(ctx, 'MENU', b.x + b.w / 2, b.y + 3, '#ffd2d8', 1, null, 'center');
    }
  }
}

function drawPlayerQuadrant(p, nowSec) {
  const { qx, qy, qw, qh, gridX, gridY, gridW, gridH, sideX, sideY, sideW, sideH, rackX, rackY, rackW, rackH, qteBar, shuffleBtn, clearBtn } = p.layout;
  const isHuman = p.id === engine.controlledPlayerId;
  const controlledPlayer = engine.players[engine.controlledPlayerId];
  const humanDraggingAttack =
    controlledPlayer &&
    controlledPlayer.id !== p.id &&
    controlledPlayer.held &&
    controlledPlayer.held.fromType === 'rack' &&
    controlledPlayer.pendingAttacks > 0;

  // Quadrant base frame
  let borderCol = isHuman ? p.theme.color : p.theme.dark;
  if (p.flashTimer > 0) borderCol = p.flashColor;
  if (p.qte && Math.floor(nowSec * 10) % 2 === 0) borderCol = '#8cff3b';

  drawBevelBox(ctx, qx + 1, qy + 1, qw - 2, qh - 2, p.theme.bg, '#2a3352', '#090b12', borderCol);

  // --- TOP QTE / STATUS BAR ---
  const qteBg = p.qte ? (p.qte.errorFlash > 0 ? '#4d141c' : '#1b2b18') : '#101524';
  drawBevelBox(ctx, qteBar.x, qteBar.y, qteBar.w, qteBar.h, qteBg, '#2c3657', '#080a12', p.qte ? '#8cff3b' : '#080b14');

  if (p.qte) {
    // Incoming hazard tile + countdown + 4 keyboard QTE actions!
    const dropBounce = Math.round(Math.sin(nowSec * 14) * 1.5);
    drawLetterTile(ctx, qteBar.x + 4, qteBar.y + 5 + dropBounce, 14, p.qte.tile, 'hazard');
    const needToWin = p.rack.length === 0 && !p.held && p.eval.isCompleteValid;
    drawText(
      ctx,
      needToWin ? 'DODGE TO WIN!' : 'DODGE! KEYS:',
      qteBar.x + 22,
      qteBar.y + 6,
      needToWin ? '#ffd447' : '#b8ff57',
      1
    );

    // Timer bar under text
    const barX = qteBar.x + 22;
    const barY = qteBar.y + 18;
    const barW = 138;
    const pct = Math.max(0, p.qte.timer / p.qte.maxTime);
    ctx.fillStyle = '#090c14';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = pct > 0.4 ? '#8cff3b' : pct > 0.2 ? '#ffd447' : '#ff4d6a';
    ctx.fillRect(barX + 1, barY + 1, Math.round((barW - 2) * pct), 4);

    // Draw the 4 keyboard sequence boxes
    for (let i = 0; i < p.qte.sequence.length; i++) {
      const btn = p.qte.sequence[i];
      const isNext = i === p.qte.step;

      let bg = '#1e2845';
      let light = '#44588f';
      let dark = '#0f1424';
      let bdr = '#090c14';
      let txtCol = '#7588bd';

      if (btn.done) {
        bg = '#1b4d32';
        light = '#39ff96';
        dark = '#0d2618';
        bdr = '#39ff96';
        txtCol = '#39ff96';
      } else if (isNext) {
        const pulse = Math.floor(nowSec * 8) % 2 === 0;
        bg = '#2e4d18';
        light = '#d0ff73';
        dark = '#1a2e0b';
        bdr = pulse ? '#ffffff' : '#8cff3b';
        txtCol = '#ffffff';
      }

      drawBevelBox(ctx, btn.x, btn.y, btn.w, btn.h, bg, light, dark, bdr);
      drawText(ctx, btn.done ? '✓' : btn.key, btn.x + btn.w / 2, btn.y + 5, txtCol, 1, '#080b12', 'center');
    }
  } else {
    // Player name tag
    drawBevelBox(ctx, qteBar.x + 3, qteBar.y + 4, 62, 19, p.theme.dark, p.theme.color, '#0b0e17', '#080b14');
    drawText(ctx, p.name, qteBar.x + 34, qteBar.y + 10, '#ffffff', 1, '#080b14', 'center');

    if (p.shieldTimer > 0) {
      drawShieldIcon(ctx, qteBar.x + 72, qteBar.y + 9);
      drawText(ctx, `SHIELD ${p.shieldTimer.toFixed(1)}S`, qteBar.x + 86, qteBar.y + 10, '#5ee2ff', 1);
      // Shield progress bar
      const pct = Math.min(1, p.shieldTimer / engine.shieldTime);
      ctx.fillStyle = '#091624';
      ctx.fillRect(qteBar.x + 178, qteBar.y + 10, 120, 7);
      ctx.fillStyle = '#39c6ff';
      ctx.fillRect(qteBar.x + 179, qteBar.y + 11, Math.round(118 * pct), 5);
    } else if (p.pendingAttacks > 0 && p.rack.length > 0) {
      const blink = Math.floor(nowSec * 5) % 2 === 0;
      drawVirusIcon(ctx, qteBar.x + 72, qteBar.y + 9);
      drawText(
        ctx,
        `INFECT x${p.pendingAttacks}: DRAG RACK TILE!`,
        qteBar.x + 85,
        qteBar.y + 10,
        blink ? '#b8ff57' : '#ffd447',
        1
      );
    } else {
      const qKeys = PLAYER_QTE_KEYS[p.id].join('/');
      const waitingIncoming = p.rack.length === 0 && !p.held && p.eval.isCompleteValid && engine.isUnderAttack(p);
      const statusTxt = waitingIncoming
        ? 'DEFEND TO WIN!'
        : p.eval.isCompleteValid
          ? 'GRID VALID!'
          : p.eval.invalidRuns.length > 0
            ? 'FIX RED WORDS'
            : `DODGE:${qKeys}`;
      const statusCol = waitingIncoming
        ? '#ffd447'
        : p.eval.isCompleteValid
          ? '#5eff8a'
          : p.eval.invalidRuns.length > 0
            ? '#ff7585'
            : '#8596bf';
      drawText(ctx, statusTxt, qteBar.x + 74, qteBar.y + 10, statusCol, 1);
      drawText(ctx, `LEFT:${p.rack.length}`, qteBar.x + qteBar.w - 8, qteBar.y + 10, '#ffd447', 1, null, 'right');
    }
  }

  // --- CROSSWORD GRID (12x6 @ 16x16) ---
  drawBevelBox(ctx, gridX - 1, gridY - 1, gridW + 2, gridH + 2, '#0c101c', '#1c243d', '#06080f', '#070910');

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = gridX + c * TILE_SIZE;
      const cy = gridY + r * TILE_SIZE;
      ctx.fillStyle = (r + c) % 2 === 0 ? '#111728' : '#141b2e';
      ctx.fillRect(cx, cy, TILE_SIZE - 1, TILE_SIZE - 1);

      // Hover highlight for human player
      if (isHuman && p.held && p.cursor.x >= cx && p.cursor.x < cx + TILE_SIZE && p.cursor.y >= cy && p.cursor.y < cy + TILE_SIZE) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(cx, cy, TILE_SIZE - 1, TILE_SIZE - 1);
      }

      const tile = p.grid[r][c];
      if (tile) {
        const st = p.eval.cellState[`${r},${c}`] || 'normal';
        drawLetterTile(ctx, cx, cy, TILE_SIZE, tile, st);
      }
    }
  }

  // --- SIDE PANEL ---
  drawBevelBox(ctx, sideX, sideY, sideW, sideH, '#0e1322', '#232c4a', '#070910', '#070910');
  drawText(ctx, `WORDS (${p.eval.validRuns.length})`, sideX + 5, sideY + 5, '#8ca0d4', 1);

  const shownRuns = p.eval.validRuns.slice(0, 5);
  for (let i = 0; i < shownRuns.length; i++) {
    drawText(ctx, `✓${shownRuns[i].word}`, sideX + 6, sideY + 16 + i * 10, '#6eff9a', 1);
  }
  if (p.eval.invalidRuns.length > 0) {
    drawText(ctx, `×${p.eval.invalidRuns[0].word}`, sideX + 6, sideY + 66, '#ff6b7d', 1);
  } else if (p.eval.placedCount >= 2 && !p.eval.connected) {
    drawText(ctx, 'CONNECT ALL!', sideX + 6, sideY + 66, '#ffd447', 1);
  }

  // Shuffle & Clear buttons (active for human)
  const shHover = isHuman && pointInRect(p.cursor.x, p.cursor.y, shuffleBtn);
  const clHover = isHuman && pointInRect(p.cursor.x, p.cursor.y, clearBtn);
  drawBevelBox(ctx, shuffleBtn.x, shuffleBtn.y, shuffleBtn.w, shuffleBtn.h, shHover ? '#2a375e' : '#1a223b', '#44578f', '#0d111f', '#070910');
  drawText(ctx, 'SHUFFLE', shuffleBtn.x + shuffleBtn.w / 2, shuffleBtn.y + 5, '#cfe0ff', 1, null, 'center');

  drawBevelBox(ctx, clearBtn.x, clearBtn.y, clearBtn.w, clearBtn.h, clHover ? '#4a2835' : '#2e1a24', '#7a4257', '#170c12', '#070910');
  drawText(ctx, 'CLEAR', clearBtn.x + clearBtn.w / 2, clearBtn.y + 5, '#ffd0d8', 1, null, 'center');

  // --- BOTTOM LETTER RACK ---
  const rackActiveGlow = p.pendingAttacks > 0 && p.rack.length > 0;
  drawBevelBox(
    ctx, rackX, rackY, rackW, rackH,
    rackActiveGlow ? '#162917' : '#0f1424',
    rackActiveGlow ? '#8cff3b' : '#252f4d',
    '#070910',
    rackActiveGlow ? '#8cff3b' : '#070910'
  );

  for (let i = 0; i < p.rack.length; i++) {
    const rect = getRackTileRect(p, i);
    drawLetterTile(ctx, rect.x, rect.y, rect.size, p.rack[i], p.rack[i].infected ? 'infected' : 'normal');
  }

  if (p.rack.length === 0) {
    drawText(ctx, 'NO LETTERS LEFT!', rackX + rackW / 2, rackY + 13, '#6eff9a', 1, null, 'center');
  }

  // --- SHIELD VISUAL OVERLAY ---
  if (p.shieldTimer > 0) {
    ctx.strokeStyle = 'rgba(57, 198, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(qx + 3, qy + 3, qw - 6, qh - 6);
  }

  // --- ATTACK DROP TARGET OVERLAY ---
  if (humanDraggingAttack) {
    const check = engine.canReceiveAttack(p);
    const hovering = pointInRect(controlledPlayer.cursor.x, controlledPlayer.cursor.y, { x: qx, y: qy, w: qw, h: qh });
    if (check.ok) {
      ctx.fillStyle = hovering ? 'rgba(140, 255, 59, 0.22)' : 'rgba(140, 255, 59, 0.10)';
      ctx.fillRect(qx + 2, qy + 2, qw - 4, qh - 4);
      drawBevelBox(ctx, qx + 88, qy + 72, 144, 22, '#173812', '#8cff3b', '#0a1c07', '#ffffff');
      drawText(ctx, hovering ? 'RELEASE TO INFECT!' : 'DROP TO INFECT!', qx + qw / 2, qy + 79, '#ffffff', 1, '#081406', 'center');
    } else {
      ctx.fillStyle = 'rgba(20, 25, 45, 0.35)';
      ctx.fillRect(qx + 2, qy + 2, qw - 4, qh - 4);
      drawBevelBox(ctx, qx + 104, qy + 72, 112, 20, '#2e1620', '#ff6b7d', '#14080d', '#ff6b7d');
      drawText(ctx, check.reason + '!', qx + qw / 2, qy + 78, '#ffd2d8', 1, '#14080d', 'center');
    }
  }
}

function drawPlaying(nowSec) {
  drawBackgroundGrid(nowSec);
  drawTopBar();

  ctx.save();
  if (engine.screenShake > 0) {
    const mag = Math.ceil(engine.screenShake * 10);
    const sx = Math.round((Math.random() - 0.5) * mag);
    const sy = Math.round((Math.random() - 0.5) * mag);
    ctx.translate(sx, sy);
  }

  // Draw quadrants
  for (const p of engine.players) {
    drawPlayerQuadrant(p, nowSec);
  }

  // Draw flying infection projectiles
  for (const proj of engine.projectiles) {
    const t = proj.t;
    const x = proj.startX + (proj.endX - proj.startX) * t;
    const arc = Math.sin(t * Math.PI) * -36;
    const y = proj.startY + (proj.endY - proj.startY) * t + arc;
    drawLetterTile(ctx, x - TILE_SIZE / 2, y - TILE_SIZE / 2, TILE_SIZE, proj.tile, 'hazard');
  }

  // Draw held tiles attached to player cursors
  for (const p of engine.players) {
    if (p.held) {
      drawLetterTile(
        ctx,
        p.cursor.x - TILE_SIZE / 2,
        p.cursor.y - TILE_SIZE / 2,
        TILE_SIZE,
        p.held.tile,
        p.held.tile.infected ? 'infected' : 'normal'
      );
    }
  }

  // Draw particles
  for (const pt of engine.particles) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
  }

  // Draw popups
  for (const pop of engine.popups) {
    drawText(ctx, pop.text, pop.x, pop.y, pop.color, 1, '#080b14', 'center');
  }

  // Draw ALL players' independent pixel-art mouse cursors!
  for (const p of engine.players) {
    drawPixelCursor(ctx, p.cursor.x, p.cursor.y, p.theme.color, p.theme.light, p.theme.name);
  }

  ctx.restore();

  // Winner overlay
  if (engine.winner) {
    ctx.fillStyle = 'rgba(7, 9, 16, 0.78)';
    ctx.fillRect(0, TOP_BAR_H, GAME_W, GAME_H - TOP_BAR_H);

    drawBevelBox(ctx, 140, 86, 360, 178, '#141a2e', engine.winner.theme.color, '#080b14', engine.winner.theme.color);
    drawText(ctx, `${engine.winner.name} WINS!`, GAME_W / 2, 108, engine.winner.theme.color, 2, '#070910', 'center');
    drawText(ctx, 'COMPLETED ANAGRAM WITH 0 LETTERS LEFT!', GAME_W / 2, 136, '#ffffff', 1, '#070910', 'center');

    const mins = Math.floor(engine.elapsed / 60);
    const secs = Math.floor(engine.elapsed % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    drawText(ctx, `TIME: ${timeStr}  |  WORDS: ${engine.winner.eval.validRuns.length}`, GAME_W / 2, 158, '#8cff3b', 1, null, 'center');

    const wordsList = engine.winner.eval.validRuns.map((r) => r.word).slice(0, 6).join(' - ');
    if (wordsList) {
      drawText(ctx, wordsList, GAME_W / 2, 178, '#cfd8f0', 1, null, 'center');
    }

    const wb = getWinButtons();
    const againHover = pointInRect(pointer.x, pointer.y, wb.again);
    const menuHover = pointInRect(pointer.x, pointer.y, wb.menu);
    drawBevelBox(ctx, wb.again.x, wb.again.y, wb.again.w, wb.again.h, againHover ? '#37a33e' : '#26802d', '#8cff3b', '#144a18', '#071408');
    drawText(ctx, 'PLAY AGAIN', wb.again.x + wb.again.w / 2, wb.again.y + 9, '#ffffff', 1, '#081406', 'center');

    drawBevelBox(ctx, wb.menu.x, wb.menu.y, wb.menu.w, wb.menu.h, menuHover ? '#334270' : '#222c4d', '#586eb0', '#101526', '#070a12');
    drawText(ctx, 'MAIN MENU', wb.menu.x + wb.menu.w / 2, wb.menu.y + 9, '#ffffff', 1, '#080b14', 'center');
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const nowSec = now / 1000;

  if (screen === 'menu') {
    drawMenu(nowSec);
    if (pointer.inside) {
      drawPixelCursor(ctx, pointer.x, pointer.y, '#38e8ff', '#bdf7ff', 'P1');
    }
  } else if (screen === 'howto') {
    drawHowTo(nowSec);
    if (pointer.inside) {
      drawPixelCursor(ctx, pointer.x, pointer.y, '#38e8ff', '#bdf7ff', 'P1');
    }
  } else if (screen === 'playing' && engine) {
    engine.update(dt);
    drawPlaying(nowSec);
    // When winner screen is open, keep P1 pixel cursor responsive over win buttons
    if (engine.winner && pointer.inside) {
      drawPixelCursor(ctx, pointer.x, pointer.y, '#38e8ff', '#bdf7ff', '');
    }
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
