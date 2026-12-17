import { COMMON_WORDS, drawBalancedHand, isValidWord } from './dictionary.js?v=2';
import { audio } from './audio.js?v=2';

export const GAME_W = 640;
export const GAME_H = 360;
export const TOP_BAR_H = 18;
export const QUAD_W = 320;
export const QUAD_H = 171;

export const GRID_COLS = 14;
export const GRID_ROWS = 7;
export const TILE_SIZE = 14;
export const START_TILES = 20;

export const PLAYER_QTE_KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['I', 'O', 'P'],
  ['8', '9', '0'],
];

// Positional directional order: [up, left, down, right] matching W, A, S, D
export const PLAYER_KBD_CONTROLS = [
  { up: 'W', left: 'A', down: 'S', right: 'D', switchKey: 'V', selectKey: 'SPACE' },
  { up: 'Q', left: 'E', down: 'Z', right: 'C', switchKey: 'B', selectKey: 'X' },
  { up: 'R', left: 'T', down: 'Y', right: 'U', switchKey: 'N', selectKey: '7' },
  { up: 'F', left: 'G', down: 'H', right: 'J', switchKey: 'M', selectKey: 'K' },
];

export const KEY_TO_PLAYER = {};
PLAYER_QTE_KEYS.forEach((keys, pid) => {
  keys.forEach((k) => {
    KEY_TO_PLAYER[k] = pid;
  });
});

export const KEY_TO_KBD_ACTION = {};
PLAYER_KBD_CONTROLS.forEach((cfg, pid) => {
  KEY_TO_KBD_ACTION[cfg.up] = { pid, kind: 'move', dir: 'up' };
  KEY_TO_KBD_ACTION[cfg.left] = { pid, kind: 'move', dir: 'left' };
  KEY_TO_KBD_ACTION[cfg.down] = { pid, kind: 'move', dir: 'down' };
  KEY_TO_KBD_ACTION[cfg.right] = { pid, kind: 'move', dir: 'right' };
  KEY_TO_KBD_ACTION[cfg.switchKey] = { pid, kind: 'switch' };
  KEY_TO_KBD_ACTION[cfg.selectKey] = { pid, kind: 'select' };
});

export const PLAYER_THEMES = [
  { id: 0, name: 'P1', color: '#38e8ff', light: '#bdf7ff', dark: '#10708a', bg: '#131d2b' },
  { id: 1, name: 'P2', color: '#ff6b5b', light: '#ffc2ba', dark: '#8c231b', bg: '#24151c' },
  { id: 2, name: 'P3', color: '#ffd447', light: '#fff1b8', dark: '#8a6810', bg: '#211d13' },
  { id: 3, name: 'P4', color: '#d47bff', light: '#f2d4ff', dark: '#6c248c', bg: '#1f1529' },
];

export const AI_SPEEDS = {
  easy: {
    label: 'EASY',
    mul: 0.25,
    qteDelayMul: 1.8,
  },
  normal: {
    label: 'NORMAL',
    mul: 0.5,
    qteDelayMul: 1.35,
  },
  hard: {
    label: 'HARD',
    mul: 1.0,
    qteDelayMul: 1.0,
  },
};

export const DIFFICULTIES = {
  chill: {
    label: 'CHILL',
    qteTime: 4.8,
    aiCursorSpeed: 200,
    aiThinkDelay: 0.72,
    aiQteReaction: 0.52,
    aiQteErrorChance: 0.25,
    startTiles: START_TILES,
  },
  normal: {
    label: 'NORMAL',
    qteTime: 3.8,
    aiCursorSpeed: 290,
    aiThinkDelay: 0.4,
    aiQteReaction: 0.34,
    aiQteErrorChance: 0.14,
    startTiles: START_TILES,
  },
  chaotic: {
    label: 'CHAOTIC',
    qteTime: 3.0,
    aiCursorSpeed: 400,
    aiThinkDelay: 0.22,
    aiQteReaction: 0.22,
    aiQteErrorChance: 0.08,
    startTiles: START_TILES,
  },
};

let nextTileUid = 1;
export function makeTile(letter, infected = false) {
  return { uid: nextTileUid++, letter, infected };
}

export function getPlayerLayout(index, playerCount) {
  let qx = 0;
  let qy = TOP_BAR_H;
  if (playerCount === 2) {
    qx = index === 0 ? 0 : QUAD_W;
    qy = TOP_BAR_H + Math.floor((GAME_H - TOP_BAR_H - QUAD_H) / 2);
  } else {
    qx = (index % 2) * QUAD_W;
    qy = TOP_BAR_H + Math.floor(index / 2) * QUAD_H;
  }

  const gridX = qx + 8;
  const gridY = qy + 34;
  const gridW = GRID_COLS * TILE_SIZE; // 196
  const gridH = GRID_ROWS * TILE_SIZE; // 98

  const sideX = gridX + gridW + 6;
  const sideW = QUAD_W - (sideX - qx) - 6; // 104

  const rackX = qx + 8;
  const rackY = qy + 135;
  const rackW = QUAD_W - 16; // 304
  const rackH = 32;

  const qteBar = {
    x: qx + 6,
    y: qy + 4,
    w: QUAD_W - 12,
    h: 28,
  };

  const shuffleBtn = { x: sideX + 2, y: gridY + 80, w: 48, h: 15 };
  const clearBtn = { x: sideX + 54, y: gridY + 80, w: 48, h: 15 };

  return {
    qx, qy, qw: QUAD_W, qh: QUAD_H,
    gridX, gridY, gridW, gridH,
    sideX, sideY: gridY, sideW, sideH: gridH,
    rackX, rackY, rackW, rackH,
    qteBar,
    shuffleBtn,
    clearBtn,
  };
}

export function getRackPerRow(player) {
  const { rackW } = player.layout;
  const count = player.rack.length;
  const veryFull = count > 38;
  const size = veryFull ? 13 : 14;
  const gap = count <= 18 ? 2 : 1;
  return Math.max(1, Math.floor((rackW - 6) / (size + gap)));
}

export function getRackTileRect(player, idx) {
  const { rackX, rackY, rackW } = player.layout;
  const count = player.rack.length;
  const veryFull = count > 38;
  const size = veryFull ? 13 : 14;
  const gap = count <= 18 ? 2 : 1;
  const perRow = Math.floor((rackW - 6) / (size + gap));
  const row = Math.floor(idx / perRow);
  const col = idx % perRow;
  return {
    x: rackX + 4 + col * (size + gap),
    y: rackY + 2 + row * (size + 1),
    size,
  };
}

export function createPlayer(index, playerCount, isAI, diffConfig, controlMode = 'keyboard') {
  const theme = PLAYER_THEMES[index];
  const layout = getPlayerLayout(index, playerCount);
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
  const hand = drawBalancedHand(diffConfig.startTiles);
  const rack = hand.map((ch) => makeTile(ch, false));

  return {
    id: index,
    name: isAI ? `${theme.name} BOT` : `${theme.name} YOU`,
    theme,
    isAI,
    controlMode, // 'keyboard' | 'mouse'
    layout,
    grid,
    rack,
    rewardedWords: new Set(),
    pendingAttacks: 0,
    shieldTimer: 0,
    qte: null,
    held: null, // { tile, fromType: 'rack'|'grid', fromR, fromC, fromRackIdx? }
    kbd: {
      zone: 'rack', // 'rack' | 'grid' | 'buttons' | 'target'
      gridR: Math.floor(GRID_ROWS / 2),
      gridC: Math.floor(GRID_COLS / 2) - 1,
      rackIdx: 0,
      buttonId: 'clear', // 'shuffle' | 'clear'
      targetPlayerId: index,
    },
    cursor: {
      x: layout.qx + QUAD_W / 2,
      y: layout.qy + QUAD_H / 2,
      clickFlash: 0,
    },
    eval: {
      placedCount: 0,
      validRuns: [],
      invalidRuns: [],
      cellState: {}, // "r,c" -> 'valid'|'invalid'|'isolated'
      connected: false,
      isCompleteValid: false,
    },
    ai: {
      timer: (0.4 + index * 0.25) / (diffConfig.aiSpeedMul || 0.5),
      kbdStepTimer: 0,
      plan: [], // queue of actions: { type, ... }
      draggingToTarget: null,
      pauseTimer: 0,
      stuckCycles: 0,
    },
    flashTimer: 0,
    flashColor: '#ffffff',
  };
}

/**
 * Evaluate crossword validity, word runs, and connectivity for a player's grid.
 */
export function evaluateBoard(player) {
  const grid = player.grid;
  const validRuns = [];
  const invalidRuns = [];
  const cellState = {};
  let placedCount = 0;

  const cells = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (grid[r][c]) {
        placedCount++;
        cells.push([r, c]);
      }
    }
  }

  // Horizontal runs
  for (let r = 0; r < GRID_ROWS; r++) {
    let c = 0;
    while (c < GRID_COLS) {
      if (!grid[r][c]) {
        c++;
        continue;
      }
      const startC = c;
      let word = '';
      const runCells = [];
      while (c < GRID_COLS && grid[r][c]) {
        word += grid[r][c].letter;
        runCells.push([r, c]);
        c++;
      }
      if (word.length >= 2) {
        const ok = isValidWord(word);
        const run = { word, cells: runCells, dir: 'H', startR: r, startC };
        if (ok) validRuns.push(run);
        else invalidRuns.push(run);
      }
    }
  }

  // Vertical runs
  for (let c = 0; c < GRID_COLS; c++) {
    let r = 0;
    while (r < GRID_ROWS) {
      if (!grid[r][c]) {
        r++;
        continue;
      }
      const startR = r;
      let word = '';
      const runCells = [];
      while (r < GRID_ROWS && grid[r][c]) {
        word += grid[r][c].letter;
        runCells.push([r, c]);
        r++;
      }
      if (word.length >= 2) {
        const ok = isValidWord(word);
        const run = { word, cells: runCells, dir: 'V', startR, startC: c };
        if (ok) validRuns.push(run);
        else invalidRuns.push(run);
      }
    }
  }

  // Cell visual state
  for (const [r, c] of cells) {
    cellState[`${r},${c}`] = 'isolated';
  }
  for (const run of validRuns) {
    for (const [r, c] of run.cells) {
      cellState[`${r},${c}`] = 'valid';
    }
  }
  for (const run of invalidRuns) {
    for (const [r, c] of run.cells) {
      cellState[`${r},${c}`] = 'invalid';
    }
  }

  // Connectivity BFS
  let connected = false;
  if (placedCount >= 2) {
    const visited = new Set();
    const queue = [cells[0]];
    visited.add(`${cells[0][0]},${cells[0][1]}`);
    while (queue.length > 0) {
      const [cr, cc] = queue.shift();
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dr, dc] of dirs) {
        const nr = cr + dr;
        const nc = cc + dc;
        const key = `${nr},${nc}`;
        if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS && grid[nr][nc] && !visited.has(key)) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
    connected = visited.size === placedCount;
  }

  const isCompleteValid =
    placedCount >= 2 &&
    connected &&
    invalidRuns.length === 0 &&
    validRuns.length >= 1;

  player.eval = {
    placedCount,
    validRuns,
    invalidRuns,
    cellState,
    connected,
    isCompleteValid,
  };

  return player.eval;
}

export class GameEngine {
  constructor(options = {}) {
    this.playerCount = options.playerCount || 4;
    this.difficultyKey = options.difficulty || 'normal';
    this.diff = DIFFICULTIES[this.difficultyKey] || DIFFICULTIES.normal;
    this.aiSpeedKey = options.aiSpeed || 'normal';
    this.aiSpeed = AI_SPEEDS[this.aiSpeedKey] || AI_SPEEDS.normal;
    this.shieldTime = [3, 4, 5].includes(options.shieldTime) ? options.shieldTime : 4;
    const controlModes = Array.isArray(options.controlModes)
      ? options.controlModes
      : ['keyboard', 'keyboard', 'keyboard', 'keyboard'];
    const botCount = Math.max(
      0,
      Math.min(this.playerCount - 1, Number.isFinite(options.botCount) ? options.botCount : 0)
    );
    const botStartIndex = this.playerCount - botCount;

    const playerDiff = { ...this.diff, aiSpeedMul: this.aiSpeed.mul };
    this.players = [];
    for (let i = 0; i < this.playerCount; i++) {
      const mode = controlModes[i] === 'mouse' ? 'mouse' : 'keyboard';
      const isAI = i >= botStartIndex;
      this.players.push(createPlayer(i, this.playerCount, isAI, playerDiff, mode));
    }

    // Which human seat the physical mouse controls (only if that seat uses 'mouse' mode)
    const firstMouseHuman = this.players.find((p) => !p.isAI && p.controlMode === 'mouse');
    this.controlledPlayerId = firstMouseHuman ? firstMouseHuman.id : null;
    this.elapsed = 0;
    this.winner = null;

    this.projectiles = []; // Flying infectious tiles arcing into target QTE zone
    this.particles = [];
    this.popups = []; // Floating pixel text popups
    this.screenShake = 0;
  }

  addPopup(text, x, y, color = '#ffffff', life = 1.1) {
    this.popups.push({ text, x, y, color, life, maxLife: life });
  }

  addBurst(x, y, color, count = 12, speed = 75) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 15,
        color,
        size: Math.random() < 0.5 ? 2 : 3,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  canReceiveAttack(target) {
    if (!target || this.winner) return { ok: false, reason: 'OVER' };
    if (target.shieldTimer > 0) return { ok: false, reason: 'SHIELDED' };
    if (target.qte) return { ok: false, reason: 'BUSY' };
    // Check if an incoming projectile is already heading for this target
    if (this.projectiles.some((p) => p.toId === target.id)) return { ok: false, reason: 'BUSY' };
    return { ok: true };
  }

  getPlayerAtPoint(x, y) {
    for (const p of this.players) {
      const { qx, qy, qw, qh } = p.layout;
      if (x >= qx && x < qx + qw && y >= qy && y < qy + qh) {
        return p;
      }
    }
    return null;
  }

  setSeatAI(playerId, isAI) {
    const p = this.players[playerId];
    if (!p) return;
    if (p.held) this.returnHeldTile(p);
    p.isAI = isAI;
    p.name = isAI ? `${p.theme.name} BOT` : `${p.theme.name} YOU`;
    p.ai.plan = [];
    if (isAI && this.controlledPlayerId === playerId) {
      this.controlledPlayerId = null;
    }
  }

  toggleTopBarSeat(playerId) {
    const p = this.players[playerId];
    if (!p) return;

    if (p.controlMode === 'mouse') {
      if (this.controlledPlayerId === playerId) {
        // Only toggle mouse seat off if another human seat exists
        const otherHuman = this.players.some((other) => other.id !== playerId && !other.isAI);
        if (otherHuman) {
          this.setSeatAI(playerId, true);
        }
        return;
      }
      // Reassign physical mouse from any previous mouse-controlled seat
      if (this.controlledPlayerId !== null) {
        this.setSeatAI(this.controlledPlayerId, true);
      }
      this.switchControlledSeat(playerId);
    } else {
      // Keyboard-mode seats can be toggled independently so an external API can drive P2-P4
      const nextIsAI = !p.isAI;
      if (nextIsAI) {
        const otherHuman = this.players.some((other) => other.id !== playerId && !other.isAI);
        if (!otherHuman) return;
      }
      this.setSeatAI(playerId, nextIsAI);
    }
  }

  switchControlledSeat(playerId) {
    const prev = this.controlledPlayerId !== null ? this.players[this.controlledPlayerId] : null;
    if (prev && prev.held) {
      this.returnHeldTile(prev);
    }
    const next = this.players[playerId];
    if (!next) return;
    this.controlledPlayerId = next.controlMode === 'mouse' ? playerId : null;
    next.isAI = false;
    next.name = `${next.theme.name} YOU`;
    next.ai.plan = [];
  }

  clampKbdRackIdx(player) {
    if (player.rack.length === 0) {
      player.kbd.rackIdx = 0;
    } else {
      player.kbd.rackIdx = Math.max(0, Math.min(player.rack.length - 1, player.kbd.rackIdx));
    }
  }

  returnHeldTile(player) {
    if (!player.held) return;
    const { tile, fromType, fromR, fromC, fromRackIdx } = player.held;
    if (fromType === 'grid' && !player.grid[fromR][fromC]) {
      player.grid[fromR][fromC] = tile;
    } else if (fromType === 'rack' && typeof fromRackIdx === 'number') {
      const insertAt = Math.max(0, Math.min(player.rack.length, fromRackIdx));
      player.rack.splice(insertAt, 0, tile);
      player.kbd.rackIdx = insertAt;
    } else {
      player.rack.push(tile);
    }
    player.held = null;
    if (player.kbd.zone === 'target') {
      player.kbd.zone = 'rack';
    }
    this.clampKbdRackIdx(player);
    this.afterBoardChange(player, false);
  }

  shuffleRack(player) {
    for (let i = player.rack.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [player.rack[i], player.rack[j]] = [player.rack[j], player.rack[i]];
    }
    if (!player.isAI || player.id === this.controlledPlayerId) audio.click();
  }

  clearBoard(player) {
    if (player.held) this.returnHeldTile(player);
    let moved = false;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (player.grid[r][c]) {
          player.rack.push(player.grid[r][c]);
          player.grid[r][c] = null;
          moved = true;
        }
      }
    }
    if (moved) {
      this.clampKbdRackIdx(player);
      this.afterBoardChange(player, false);
      if (!player.isAI || player.id === this.controlledPlayerId) audio.place();
    }
  }

  isUnderAttack(player) {
    return Boolean(player.qte) || this.projectiles.some((proj) => proj.toId === player.id);
  }

  checkWin(player) {
    if (this.winner) return false;
    if (player.rack.length === 0 && !player.held && player.eval.isCompleteValid) {
      if (this.isUnderAttack(player)) {
        return false;
      }
      this.winner = player;
      audio.win();
      this.addBurst(player.layout.qx + QUAD_W / 2, player.layout.qy + QUAD_H / 2, player.theme.color, 36, 130);
      return true;
    }
    return false;
  }

  afterBoardChange(player, checkNewWords = true) {
    const ev = evaluateBoard(player);

    // Check immediate win first (blocked if player is currently under attack / in QTE)
    if (this.checkWin(player)) {
      return;
    }

    if (!checkNewWords) return;

    // Award 1 infect discard for each newly formed valid word whose cells aren't touching invalid runs
    const invalidCellSet = new Set();
    for (const bad of ev.invalidRuns) {
      for (const [r, c] of bad.cells) {
        invalidCellSet.add(`${r},${c}`);
      }
    }

    let newWordsCount = 0;
    let lastWord = '';
    for (const run of ev.validRuns) {
      const touchesInvalid = run.cells.some(([r, c]) => invalidCellSet.has(`${r},${c}`));
      if (touchesInvalid) continue;
      if (!player.rewardedWords.has(run.word)) {
        player.rewardedWords.add(run.word);
        newWordsCount++;
        lastWord = run.word;
      }
    }

    if (newWordsCount > 0) {
      player.pendingAttacks += newWordsCount;
      const cx = player.layout.gridX + player.layout.gridW / 2;
      const cy = player.layout.gridY + 12;
      this.addPopup(`${lastWord}! +${newWordsCount} INFECT`, cx, cy, '#8cff3b', 1.3);
      if (player.id === this.controlledPlayerId || !player.isAI) {
        audio.wordSuccess();
      }
    }
  }

  launchInfection(attacker, target, tile, startX, startY) {
    if (attacker.pendingAttacks <= 0) return false;
    const check = this.canReceiveAttack(target);
    if (!check.ok) return false;

    attacker.pendingAttacks -= 1;
    const { qteBar } = target.layout;
    const endX = qteBar.x + 18;
    const endY = qteBar.y + 14;

    this.projectiles.push({
      fromId: attacker.id,
      toId: target.id,
      tile: { ...tile, infected: true },
      startX,
      startY,
      endX,
      endY,
      t: 0,
      duration: 0.36,
    });

    if (!attacker.isAI || !target.isAI || attacker.id === this.controlledPlayerId || target.id === this.controlledPlayerId) {
      audio.launchInfect();
    }
    return true;
  }

  startQTE(target, tile, fromId) {
    const { qteBar } = target.layout;
    const baseKeys = PLAYER_QTE_KEYS[target.id] || PLAYER_QTE_KEYS[0];
    const repeatedKey = baseKeys[Math.floor(Math.random() * baseKeys.length)];
    const seqKeys = [baseKeys[0], baseKeys[1], baseKeys[2], repeatedKey];
    for (let i = seqKeys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seqKeys[i], seqKeys[j]] = [seqKeys[j], seqKeys[i]];
    }

    const sequence = seqKeys.map((key, idx) => ({
      x: qteBar.x + 168 + idx * 34,
      y: qteBar.y + 5,
      w: 28,
      h: 18,
      key,
      done: false,
    }));

    target.qte = {
      tile,
      fromId,
      sequence,
      step: 0,
      timer: this.diff.qteTime,
      maxTime: this.diff.qteTime,
      errorFlash: 0,
      aiNextKeyTimer: (this.diff.aiQteReaction + Math.random() * 0.25) * this.aiSpeed.qteDelayMul,
    };

    target.flashTimer = 0.25;
    target.flashColor = '#8cff3b';
    this.addPopup(`INCOMING ${tile.letter}!`, qteBar.x + 90, qteBar.y + 18, '#8cff3b', 0.9);
  }

  handleGlobalKeyDown(rawKey, code = '') {
    if (this.winner) return false;
    const key = (code === 'Space' || rawKey === ' ' || rawKey === 'Spacebar')
      ? 'SPACE'
      : String(rawKey).toUpperCase();

    // 1. Check defensive QTE keys (active for BOTH 'keyboard' and 'mouse' control modes)
    const qteOwnerId = KEY_TO_PLAYER[key];
    if (qteOwnerId !== undefined) {
      const player = this.players[qteOwnerId];
      if (!player || player.isAI || !player.qte) return false;
      return this.handleQTEKey(player, key);
    }

    // 2. Check keyboard-only navigation / switch / select keys
    const act = KEY_TO_KBD_ACTION[key];
    if (!act) return false;
    const player = this.players[act.pid];
    if (!player || player.isAI || player.controlMode !== 'keyboard') return false;

    if (act.kind === 'move') {
      return this.kbdMove(player, act.dir);
    }
    if (act.kind === 'switch') {
      return this.kbdSwitch(player);
    }
    if (act.kind === 'select') {
      return this.kbdSelect(player);
    }
    return false;
  }

  getTargetNeighbor(currentId, dir) {
    if (this.playerCount <= 1) return 0;
    if (this.playerCount === 2) {
      if (dir === 'left') return 0;
      if (dir === 'right') return 1;
      return currentId;
    }
    const row = Math.floor(currentId / 2);
    const col = currentId % 2;
    let nr = row;
    let nc = col;
    if (dir === 'up') nr = Math.max(0, row - 1);
    else if (dir === 'down') nr = Math.min(1, row + 1);
    else if (dir === 'left') nc = Math.max(0, col - 1);
    else if (dir === 'right') nc = Math.min(1, col + 1);

    let nextId = nr * 2 + nc;
    if (nextId >= this.playerCount) {
      // 3-player fallback when moving into missing bottom-right slot
      if (dir === 'down' && currentId === 1) nextId = 2;
      else if (dir === 'right' && currentId === 2) nextId = 1;
      else nextId = currentId;
    }
    return nextId;
  }

  kbdMove(player, dir) {
    const kbd = player.kbd;
    if (kbd.zone === 'grid') {
      if (dir === 'up') kbd.gridR = Math.max(0, kbd.gridR - 1);
      else if (dir === 'down') kbd.gridR = Math.min(GRID_ROWS - 1, kbd.gridR + 1);
      else if (dir === 'left') kbd.gridC = Math.max(0, kbd.gridC - 1);
      else if (dir === 'right') kbd.gridC = Math.min(GRID_COLS - 1, kbd.gridC + 1);
      return true;
    }

    if (kbd.zone === 'rack') {
      this.clampKbdRackIdx(player);
      const len = player.rack.length;
      const perRow = getRackPerRow(player);
      const row = Math.floor(kbd.rackIdx / perRow);

      if (dir === 'left') {
        if (len > 0 && kbd.rackIdx > 0) kbd.rackIdx--;
      } else if (dir === 'right') {
        if (len > 0 && kbd.rackIdx < len - 1) kbd.rackIdx++;
      } else if (dir === 'down') {
        if (len > 0 && (row + 1) * perRow < len) {
          kbd.rackIdx = Math.min(len - 1, kbd.rackIdx + perRow);
        }
      } else if (dir === 'up') {
        if (len > 0 && row > 0) {
          kbd.rackIdx = Math.max(0, kbd.rackIdx - perRow);
        } else {
          kbd.zone = 'buttons';
          kbd.buttonId = 'clear';
        }
      }
      return true;
    }

    if (kbd.zone === 'buttons') {
      if (dir === 'left') kbd.buttonId = 'shuffle';
      else if (dir === 'right') kbd.buttonId = 'clear';
      else if (dir === 'down') {
        kbd.zone = 'rack';
        this.clampKbdRackIdx(player);
      }
      return true;
    }

    if (kbd.zone === 'target') {
      kbd.targetPlayerId = this.getTargetNeighbor(kbd.targetPlayerId, dir);
      return true;
    }

    return false;
  }

  kbdSwitch(player) {
    const kbd = player.kbd;
    if (kbd.zone === 'target') {
      kbd.zone = 'grid';
      return true;
    }
    if (kbd.zone === 'grid') {
      if (player.held && player.held.fromType === 'rack') {
        kbd.zone = 'target';
        kbd.targetPlayerId = player.id;
      } else {
        kbd.zone = 'rack';
        this.clampKbdRackIdx(player);
      }
      return true;
    }
    // From 'rack' or 'buttons' -> switch to main grid
    kbd.zone = 'grid';
    return true;
  }

  kbdSelect(player) {
    const kbd = player.kbd;
    const playSfx = !player.isAI;

    if (kbd.zone === 'buttons') {
      if (kbd.buttonId === 'clear') {
        this.clearBoard(player);
        return true;
      }
      if (kbd.buttonId === 'shuffle') {
        this.shuffleRack(player);
        return true;
      }
      return false;
    }

    if (kbd.zone === 'target') {
      if (!player.held) {
        kbd.zone = 'rack';
        this.clampKbdRackIdx(player);
        return false;
      }
      const target = this.players[kbd.targetPlayerId];
      if (!target || target.id === player.id) {
        this.returnHeldTile(player);
        kbd.zone = 'rack';
        if (playSfx) audio.place();
        return true;
      }

      const held = player.held;
      if (player.pendingAttacks > 0 && held.fromType === 'rack') {
        const check = this.canReceiveAttack(target);
        if (check.ok) {
          const sx = player.layout.rackX + player.layout.rackW / 2;
          const sy = player.layout.rackY + 8;
          player.held = null;
          kbd.zone = 'rack';
          this.clampKbdRackIdx(player);
          this.launchInfection(player, target, held.tile, sx, sy);
          this.afterBoardChange(player, false);
          return true;
        }
        this.addPopup(check.reason + '!', target.layout.qx + QUAD_W / 2, target.layout.qy + 76, '#ff6b6b', 0.9);
        if (playSfx) audio.qteMiss();
        this.returnHeldTile(player);
        kbd.zone = 'rack';
        return true;
      }

      this.addPopup('SPELL WORD FIRST!', target.layout.qx + QUAD_W / 2, target.layout.qy + 76, '#ffd447', 0.9);
      if (playSfx) audio.qteMiss();
      this.returnHeldTile(player);
      kbd.zone = 'rack';
      return true;
    }

    if (kbd.zone === 'rack') {
      if (player.held) {
        player.rack.push(player.held.tile);
        player.held = null;
        kbd.rackIdx = player.rack.length - 1;
        if (playSfx) audio.place();
        this.afterBoardChange(player, false);
        return true;
      }
      if (player.rack.length === 0) return false;
      this.clampKbdRackIdx(player);
      const idx = kbd.rackIdx;
      const [tile] = player.rack.splice(idx, 1);
      player.held = { tile, fromType: 'rack', fromR: -1, fromC: -1, fromRackIdx: idx };
      this.clampKbdRackIdx(player);
      kbd.zone = 'target';
      kbd.targetPlayerId = player.id;
      if (playSfx) audio.pickup();
      return true;
    }

    if (kbd.zone === 'grid') {
      const r = kbd.gridR;
      const c = kbd.gridC;
      if (player.held) {
        const held = player.held;
        const existing = player.grid[r][c];
        player.grid[r][c] = held.tile;
        player.held = null;
        if (existing) {
          if (held.fromType === 'grid') {
            player.grid[held.fromR][held.fromC] = existing;
          } else {
            player.rack.push(existing);
          }
        }
        this.clampKbdRackIdx(player);
        if (playSfx) audio.place();
        this.afterBoardChange(player, true);
        return true;
      }
      if (player.grid[r][c]) {
        const tile = player.grid[r][c];
        player.grid[r][c] = null;
        player.held = { tile, fromType: 'grid', fromR: r, fromC: c };
        this.afterBoardChange(player, false);
        if (playSfx) audio.pickup();
        return true;
      }
      return false;
    }

    return false;
  }

  handleQTEKey(player, rawKey) {
    const qte = player.qte;
    if (!qte) return false;

    const key = String(rawKey).toUpperCase();
    const allowed = PLAYER_QTE_KEYS[player.id];
    if (!allowed || !allowed.includes(key)) return false;

    const targetItem = qte.sequence[qte.step];
    if (!targetItem) return false;

    if (key === targetItem.key) {
      targetItem.done = true;
      qte.step++;
      if (!player.isAI || player.id === this.controlledPlayerId) audio.qteHit(qte.step - 1);
      this.addBurst(targetItem.x + targetItem.w / 2, targetItem.y + targetItem.h / 2, '#39ff96', 6, 45);

      if (qte.step >= qte.sequence.length) {
        // Deflected! Grant protection shield regardless of dodge/infection outcome
        const { qteBar } = player.layout;
        this.addBurst(qteBar.x + 20, qteBar.y + 14, '#8cff3b', 16, 80);
        this.addPopup('DEFLECTED!', qteBar.x + 120, qteBar.y + 22, '#39ff96', 1.0);
        if (!player.isAI || player.id === this.controlledPlayerId) audio.deflect();
        player.qte = null;
        player.shieldTimer = this.shieldTime;
        this.checkWin(player);
      }
      return true;
    }

    // Wrong key penalty
    qte.timer = Math.max(0.05, qte.timer - 0.45);
    qte.errorFlash = 0.2;
    if (!player.isAI || player.id === this.controlledPlayerId) audio.qteMiss();
    return true;
  }

  infectPlayer(player, tile) {
    player.qte = null;
    player.rack.push({ ...tile, infected: true });
    player.shieldTimer = this.shieldTime;
    player.flashTimer = 0.4;
    player.flashColor = '#ff4d6a';
    this.screenShake = Math.max(this.screenShake, player.id === this.controlledPlayerId ? 0.25 : 0.1);

    const { qteBar } = player.layout;
    this.addBurst(qteBar.x + 80, qteBar.y + 20, '#8cff3b', 18, 85);
    this.addPopup(`INFECTED +${tile.letter}!`, qteBar.x + 100, qteBar.y + 28, '#ff6b7d', 1.25);

    if (!player.isAI || player.id === this.controlledPlayerId) {
      audio.infected();
    }
  }

  // Human mouse interactions (works only when controlledPlayerId is a 'mouse'-mode seat)
  onPointerMove(x, y) {
    if (this.controlledPlayerId === null) return;
    const p = this.players[this.controlledPlayerId];
    if (!p || p.controlMode !== 'mouse') return;
    p.cursor.x = Math.max(2, Math.min(GAME_W - 6, x));
    p.cursor.y = Math.max(2, Math.min(GAME_H - 6, y));
  }

  onPointerDown(x, y) {
    if (this.controlledPlayerId === null) return false;
    const p = this.players[this.controlledPlayerId];
    if (!p || p.controlMode !== 'mouse' || this.winner) return false;
    p.cursor.x = x;
    p.cursor.y = y;
    p.cursor.clickFlash = 0.12;

    // 1. If already holding a tile (click-pick mode), drop it!
    if (p.held) {
      this.dropHeldAt(p, x, y);
      return true;
    }

    // 2. Check utility buttons (Shuffle / Clear)
    const { shuffleBtn, clearBtn } = p.layout;
    if (x >= shuffleBtn.x && x <= shuffleBtn.x + shuffleBtn.w && y >= shuffleBtn.y && y <= shuffleBtn.y + shuffleBtn.h) {
      this.shuffleRack(p);
      return true;
    }
    if (x >= clearBtn.x && x <= clearBtn.x + clearBtn.w && y >= clearBtn.y && y <= clearBtn.y + clearBtn.h) {
      this.clearBoard(p);
      return true;
    }

    // 4. Pick up tile from rack
    for (let i = p.rack.length - 1; i >= 0; i--) {
      const rect = getRackTileRect(p, i);
      if (x >= rect.x && x <= rect.x + rect.size && y >= rect.y && y <= rect.y + rect.size) {
        const [tile] = p.rack.splice(i, 1);
        p.held = { tile, fromType: 'rack', fromR: -1, fromC: -1, downX: x, downY: y };
        audio.pickup();
        return true;
      }
    }

    // 5. Pick up tile from own grid
    const { gridX, gridY, gridW, gridH } = p.layout;
    if (x >= gridX && x < gridX + gridW && y >= gridY && y < gridY + gridH) {
      const c = Math.floor((x - gridX) / TILE_SIZE);
      const r = Math.floor((y - gridY) / TILE_SIZE);
      if (p.grid[r][c]) {
        const tile = p.grid[r][c];
        p.grid[r][c] = null;
        p.held = { tile, fromType: 'grid', fromR: r, fromC: c, downX: x, downY: y };
        this.afterBoardChange(p, false);
        audio.pickup();
        return true;
      }
    }

    return false;
  }

  onPointerUp(x, y) {
    if (this.controlledPlayerId === null) return;
    const p = this.players[this.controlledPlayerId];
    if (!p || p.controlMode !== 'mouse' || !p.held || this.winner) return;

    // If user barely moved mouse (< 5px), keep tile picked up (supports click-to-pick + click-to-drop!)
    const dist = Math.hypot(x - p.held.downX, y - p.held.downY);
    if (dist < 5) {
      return;
    }

    this.dropHeldAt(p, x, y);
  }

  dropHeldAt(p, x, y) {
    if (!p.held) return;
    const held = p.held;

    // Check if dropped onto another player's quadrant while having pendingAttacks
    const targetPlayer = this.getPlayerAtPoint(x, y);
    if (targetPlayer && targetPlayer.id !== p.id) {
      if (p.pendingAttacks > 0 && held.fromType === 'rack') {
        const check = this.canReceiveAttack(targetPlayer);
        if (check.ok) {
          p.held = null;
          this.launchInfection(p, targetPlayer, held.tile, x, y);
          this.afterBoardChange(p, false);
          return;
        } else {
          this.addPopup(check.reason + '!', x, y - 8, '#ff6b6b', 0.9);
          audio.qteMiss();
          this.returnHeldTile(p);
          return;
        }
      } else if (p.pendingAttacks > 0 && held.fromType === 'grid') {
        this.addPopup('USE RACK TILE!', x, y - 8, '#ffd447', 0.9);
        audio.qteMiss();
        this.returnHeldTile(p);
        return;
      } else {
        this.addPopup('SPELL WORD FIRST!', x, y - 8, '#ffd447', 0.9);
        audio.qteMiss();
        this.returnHeldTile(p);
        return;
      }
    }

    // Check if dropped onto own grid
    const { gridX, gridY, gridW, gridH } = p.layout;
    if (x >= gridX && x < gridX + gridW && y >= gridY && y < gridY + gridH) {
      const c = Math.floor((x - gridX) / TILE_SIZE);
      const r = Math.floor((y - gridY) / TILE_SIZE);
      if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
        const existing = p.grid[r][c];
        p.grid[r][c] = held.tile;
        p.held = null;
        if (existing) {
          // Swap back to origin if possible, else rack
          if (held.fromType === 'grid') {
            p.grid[held.fromR][held.fromC] = existing;
          } else {
            p.rack.push(existing);
          }
        }
        audio.place();
        this.afterBoardChange(p, true);
        return;
      }
    }

    // Dropped onto own rack area or neutral space -> return to rack
    const { rackX, rackY, rackW, rackH } = p.layout;
    if (x >= rackX - 10 && x <= rackX + rackW + 10 && y >= rackY - 10 && y <= rackY + rackH + 10) {
      p.rack.push(held.tile);
      p.held = null;
      audio.place();
      this.afterBoardChange(p, false);
      return;
    }

    // Fallback: return where it came from
    this.returnHeldTile(p);
  }

  update(dt) {
    if (this.winner) {
      this.updateParticlesAndPopups(dt);
      return;
    }

    this.elapsed += dt;
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt);

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.t += dt / proj.duration;
      if (proj.t >= 1) {
        const target = this.players[proj.toId];
        this.projectiles.splice(i, 1);
        if (target && !target.qte && target.shieldTimer <= 0) {
          this.startQTE(target, proj.tile, proj.fromId);
        } else if (target) {
          // Rare race safeguard: if somehow shielded mid-flight, bounce into sparks
          this.addBurst(proj.endX, proj.endY, '#39c6ff', 10, 50);
        }
      }
    }

    // Update players
    for (const p of this.players) {
      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
      if (p.flashTimer > 0) p.flashTimer = Math.max(0, p.flashTimer - dt);
      if (p.cursor.clickFlash > 0) p.cursor.clickFlash = Math.max(0, p.cursor.clickFlash - dt);

      if (p.qte) {
        p.qte.timer -= dt;
        if (p.qte.errorFlash > 0) p.qte.errorFlash = Math.max(0, p.qte.errorFlash - dt);
        if (p.qte.timer <= 0) {
          this.infectPlayer(p, p.qte.tile);
        }
      }

      if (p.isAI) {
        this.updateAI(p, dt);
      }

      if (!this.winner && p.rack.length === 0 && !p.held && p.eval.isCompleteValid) {
        this.checkWin(p);
      }
    }

    this.updateParticlesAndPopups(dt);
  }

  updateParticlesAndPopups(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 16 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  // Move AI cursor toward (tx, ty); returns true when arrived
  moveCursorToward(p, tx, ty, dt, speedMul = 1) {
    const dx = tx - p.cursor.x;
    const dy = ty - p.cursor.y;
    const dist = Math.hypot(dx, dy);
    const step = this.diff.aiCursorSpeed * this.aiSpeed.mul * speedMul * dt;
    if (dist <= step || dist < 1.5) {
      p.cursor.x = tx;
      p.cursor.y = ty;
      return true;
    }
    p.cursor.x += (dx / dist) * step;
    p.cursor.y += (dy / dist) * step;
    return false;
  }

  updateAI(p, dt) {
    // Priority 1: Defend active QTE using assigned keyboard keys!
    if (p.qte) {
      // Cancel any held tile safely if attacked mid-drag
      if (p.held) this.returnHeldTile(p);
      p.ai.plan = [];

      const qte = p.qte;
      const targetItem = qte.sequence[qte.step];
      if (!targetItem) return;

      qte.aiNextKeyTimer -= dt;
      if (qte.aiNextKeyTimer <= 0) {
        // Occasional realistic slip based on difficulty
        if (Math.random() < this.diff.aiQteErrorChance) {
          const keys = PLAYER_QTE_KEYS[p.id];
          const wrongKey = keys.find((k) => k !== targetItem.key);
          if (wrongKey) {
            this.handleQTEKey(p, wrongKey);
            qte.aiNextKeyTimer = this.diff.aiQteReaction * 0.9 * this.aiSpeed.qteDelayMul;
            return;
          }
        }
        this.handleQTEKey(p, targetItem.key);
        qte.aiNextKeyTimer = this.diff.aiQteReaction * (0.75 + Math.random() * 0.5) * this.aiSpeed.qteDelayMul;
      }
      return;
    }

    // Priority 2: Execute current queued drag/place/keyboard step
    if (p.ai.plan.length > 0) {
      if (p.controlMode === 'keyboard') {
        this.stepKeyboardAI(p, dt);
        return;
      }
      const action = p.ai.plan[0];

      if (action.type === 'attack') {
        const target = this.players[action.targetId];
        if (!target || p.pendingAttacks <= 0 || p.rack.length === 0 || !this.canReceiveAttack(target).ok) {
          if (p.held) this.returnHeldTile(p);
          p.ai.plan.shift();
          return;
        }

        if (!p.held) {
          // Pick up hardest tile from rack
          const idx = this.pickWorstRackTileIndex(p);
          if (idx < 0) {
            p.ai.plan.shift();
            return;
          }
          const rect = getRackTileRect(p, idx);
          const rx = rect.x + rect.size / 2;
          const ry = rect.y + rect.size / 2;
          if (this.moveCursorToward(p, rx, ry, dt, 1.1)) {
            const [tile] = p.rack.splice(idx, 1);
            p.held = { tile, fromType: 'rack', fromR: -1, fromC: -1 };
            p.cursor.clickFlash = 0.1;
          }
        } else {
          // Drag across screen onto target quadrant!
          const tx = target.layout.qteBar.x + target.layout.qteBar.w / 2;
          const ty = target.layout.gridY + 24;
          if (this.moveCursorToward(p, tx, ty, dt, 1.15)) {
            const tile = p.held.tile;
            p.held = null;
            p.cursor.clickFlash = 0.1;
            this.launchInfection(p, target, tile, tx, ty);
            this.afterBoardChange(p, false);
            p.ai.plan.shift();
            p.ai.timer = this.diff.aiThinkDelay / this.aiSpeed.mul;
          }
        }
        return;
      }

      if (action.type === 'placeTile') {
        if (!p.held) {
          const rackIdx = p.rack.findIndex((t) => t.uid === action.tileUid);
          if (rackIdx < 0 || p.grid[action.r][action.c]) {
            p.ai.plan = [];
            return;
          }
          const rect = getRackTileRect(p, rackIdx);
          const rx = rect.x + rect.size / 2;
          const ry = rect.y + rect.size / 2;
          if (this.moveCursorToward(p, rx, ry, dt)) {
            const [tile] = p.rack.splice(rackIdx, 1);
            p.held = { tile, fromType: 'rack', fromR: -1, fromC: -1 };
            p.cursor.clickFlash = 0.08;
          }
        } else {
          const gx = p.layout.gridX + action.c * TILE_SIZE + TILE_SIZE / 2;
          const gy = p.layout.gridY + action.r * TILE_SIZE + TILE_SIZE / 2;
          if (this.moveCursorToward(p, gx, gy, dt)) {
            if (!p.grid[action.r][action.c]) {
              p.grid[action.r][action.c] = p.held.tile;
              p.held = null;
              p.cursor.clickFlash = 0.08;
              this.afterBoardChange(p, true);
            } else {
              this.returnHeldTile(p);
            }
            p.ai.plan.shift();
          }
        }
        return;
      }
    }

    // Priority 3: Think & queue next action
    p.ai.timer -= dt;
    if (p.ai.timer > 0) return;
    p.ai.timer = (this.diff.aiThinkDelay + Math.random() * 0.25) / this.aiSpeed.mul;

    // Check if we have an earned attack ready & an open enemy
    if (p.pendingAttacks > 0 && p.rack.length > 0) {
      const openTargets = this.players.filter((other) => other.id !== p.id && this.canReceiveAttack(other).ok);
      if (openTargets.length > 0) {
        // Target the opponent with fewest remaining rack tiles (most dangerous!)
        openTargets.sort((a, b) => a.rack.length - b.rack.length);
        p.ai.plan.push({ type: 'attack', targetId: openTargets[0].id });
        return;
      }
    }

    // Otherwise plan a crossword move from rack onto grid
    if (p.rack.length > 0) {
      const placement = this.findAIMove(p);
      if (placement && placement.length > 0) {
        p.ai.stuckCycles = 0;
        for (const step of placement) {
          p.ai.plan.push({ type: 'placeTile', tileUid: step.tile.uid, r: step.r, c: step.c });
        }
      } else {
        // If AI is stuck with unplaceable letters, reset board occasionally to rebuild a fresh anagram
        p.ai.stuckCycles++;
        if (p.ai.stuckCycles >= 5 && p.eval.placedCount > 0) {
          p.ai.stuckCycles = 0;
          if (p.controlMode === 'keyboard') {
            p.ai.plan.push({ type: 'clearReset', cleared: false, shuffled: false });
          } else {
            this.clearBoard(p);
            this.shuffleRack(p);
          }
        }
      }
    }
  }

  stepRackToward(p, targetIdx) {
    const perRow = getRackPerRow(p);
    const curRow = Math.floor(p.kbd.rackIdx / perRow);
    const tgtRow = Math.floor(targetIdx / perRow);
    if (curRow < tgtRow) this.kbdMove(p, 'down');
    else if (curRow > tgtRow) this.kbdMove(p, 'up');
    else if (p.kbd.rackIdx < targetIdx) this.kbdMove(p, 'right');
    else if (p.kbd.rackIdx > targetIdx) this.kbdMove(p, 'left');
  }

  stepKeyboardAI(p, dt) {
    p.ai.kbdStepTimer -= dt;
    if (p.ai.kbdStepTimer > 0) return;
    p.ai.kbdStepTimer = Math.max(0.045, 16 / (this.diff.aiCursorSpeed * this.aiSpeed.mul));

    const action = p.ai.plan[0];
    if (!action) return;

    if (action.type === 'clearReset') {
      if (p.held) {
        this.returnHeldTile(p);
        return;
      }
      if (p.kbd.zone === 'grid' || p.kbd.zone === 'target') {
        this.kbdSwitch(p);
      } else if (p.kbd.zone === 'rack') {
        this.kbdMove(p, 'up');
      } else if (p.kbd.zone === 'buttons') {
        if (!action.cleared) {
          if (p.kbd.buttonId !== 'clear') this.kbdMove(p, 'right');
          else {
            this.kbdSelect(p);
            action.cleared = true;
          }
        } else if (!action.shuffled) {
          if (p.kbd.buttonId !== 'shuffle') this.kbdMove(p, 'left');
          else {
            this.kbdSelect(p);
            action.shuffled = true;
          }
        } else {
          this.kbdMove(p, 'down');
          p.ai.plan.shift();
        }
      }
      return;
    }

    if (action.type === 'attack') {
      const target = this.players[action.targetId];
      if (!target || p.pendingAttacks <= 0 || p.rack.length === 0 || !this.canReceiveAttack(target).ok) {
        if (p.held) this.returnHeldTile(p);
        p.ai.plan.shift();
        return;
      }

      if (!p.held) {
        const idx = this.pickWorstRackTileIndex(p);
        if (idx < 0) {
          p.ai.plan.shift();
          return;
        }
        if (p.kbd.zone === 'buttons') {
          this.kbdMove(p, 'down');
        } else if (p.kbd.zone !== 'rack') {
          this.kbdSwitch(p);
        } else if (p.kbd.rackIdx !== idx) {
          this.stepRackToward(p, idx);
        } else {
          this.kbdSelect(p);
        }
      } else {
        if (p.kbd.zone !== 'target') {
          this.kbdSwitch(p);
        } else if (p.kbd.targetPlayerId !== action.targetId) {
          const cur = p.kbd.targetPlayerId;
          const curR = this.playerCount === 2 ? 0 : Math.floor(cur / 2);
          const curC = this.playerCount === 2 ? cur : cur % 2;
          const tgtR = this.playerCount === 2 ? 0 : Math.floor(action.targetId / 2);
          const tgtC = this.playerCount === 2 ? action.targetId : action.targetId % 2;
          const prev = cur;
          if (curR !== tgtR) this.kbdMove(p, curR < tgtR ? 'down' : 'up');
          else if (curC !== tgtC) this.kbdMove(p, curC < tgtC ? 'right' : 'left');
          if (p.kbd.targetPlayerId === prev) {
            p.kbd.targetPlayerId = action.targetId;
          }
        } else {
          this.kbdSelect(p);
          p.ai.plan.shift();
          p.ai.timer = this.diff.aiThinkDelay / this.aiSpeed.mul;
        }
      }
      return;
    }

    if (action.type === 'placeTile') {
      if (!p.held) {
        const rackIdx = p.rack.findIndex((t) => t.uid === action.tileUid);
        if (rackIdx < 0 || p.grid[action.r][action.c]) {
          p.ai.plan = [];
          return;
        }
        if (p.kbd.zone === 'buttons') {
          this.kbdMove(p, 'down');
        } else if (p.kbd.zone !== 'rack') {
          this.kbdSwitch(p);
        } else if (p.kbd.rackIdx !== rackIdx) {
          this.stepRackToward(p, rackIdx);
        } else {
          this.kbdSelect(p);
        }
      } else {
        if (p.kbd.zone !== 'grid') {
          this.kbdSwitch(p);
        } else if (p.kbd.gridR !== action.r) {
          this.kbdMove(p, p.kbd.gridR < action.r ? 'down' : 'up');
        } else if (p.kbd.gridC !== action.c) {
          this.kbdMove(p, p.kbd.gridC < action.c ? 'right' : 'left');
        } else {
          this.kbdSelect(p);
          p.ai.plan.shift();
        }
      }
    }
  }

  pickWorstRackTileIndex(player) {
    if (player.rack.length === 0) return -1;
    const hard = { Q: 10, Z: 9, X: 9, J: 8, K: 6, V: 6, W: 5, Y: 5, B: 4, F: 4, G: 4, H: 4, P: 4, C: 3, M: 3, D: 2 };
    let bestIdx = 0;
    let bestScore = -1;
    for (let i = 0; i < player.rack.length; i++) {
      const ch = player.rack[i].letter;
      const sc = (hard[ch] || 1) + (player.rack.filter((t) => t.letter === ch).length > 1 ? 3 : 0);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  findAIMove(player) {
    const rack = player.rack;
    if (rack.length === 0) return null;

    // Count letters available in rack
    const counts = {};
    for (const t of rack) counts[t.letter] = (counts[t.letter] || 0) + 1;

    // Case 1: Empty grid -> place a solid starting word near the middle
    if (player.eval.placedCount === 0) {
      let bestWord = null;
      // Prefer 4-6 letter words, fallback 2-3
      for (let pass = 0; pass < 2 && !bestWord; pass++) {
        const minLen = pass === 0 ? 4 : 2;
        const maxLen = Math.min(7, rack.length);
        // Sample shuffled offset into COMMON_WORDS for variety
        const startIdx = Math.floor(Math.random() * COMMON_WORDS.length);
        for (let k = 0; k < COMMON_WORDS.length; k++) {
          const w = COMMON_WORDS[(startIdx + k) % COMMON_WORDS.length];
          if (w.length < minLen || w.length > maxLen) continue;
          if (this.canFormFromCounts(w, counts)) {
            if (!bestWord || w.length > bestWord.length) {
              bestWord = w;
              if (w.length >= 5) break;
            }
          }
        }
      }
      if (!bestWord) return null;

      const startC = Math.max(1, Math.floor((GRID_COLS - bestWord.length) / 2));
      const startR = Math.floor(GRID_ROWS / 2);
      const used = new Set();
      const steps = [];
      for (let i = 0; i < bestWord.length; i++) {
        const ch = bestWord[i];
        const tile = rack.find((t) => t.letter === ch && !used.has(t.uid));
        if (!tile) return null;
        used.add(tile.uid);
        steps.push({ tile, r: startR, c: startC + i });
      }
      return steps;
    }

    // Case 2: Existing board -> find an anchor cell and intersect a valid word
    const anchors = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (player.grid[r][c]) anchors.push([r, c, player.grid[r][c].letter]);
      }
    }
    // Shuffle anchors
    for (let i = anchors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [anchors[i], anchors[j]] = [anchors[j], anchors[i]];
    }

    const startWordIdx = Math.floor(Math.random() * COMMON_WORDS.length);
    for (const [ar, ac, aLetter] of anchors) {
      // Try perpendicular direction where anchor currently has free neighbors
      const canH = (ac === 0 || !player.grid[ar][ac - 1]) && (ac === GRID_COLS - 1 || !player.grid[ar][ac + 1]);
      const canV = (ar === 0 || !player.grid[ar - 1][ac]) && (ar === GRID_ROWS - 1 || !player.grid[ar + 1][ac]);
      const dirs = [];
      if (canV) dirs.push('V');
      if (canH) dirs.push('H');
      if (dirs.length === 0) continue;

      for (const dir of dirs) {
        // Scan a generous subset of common words for fast frame budget
        for (let k = 0; k < Math.min(COMMON_WORDS.length, 1500); k++) {
          const w = COMMON_WORDS[(startWordIdx + k) % COMMON_WORDS.length];
          if (w.length > rack.length + 1) continue;
          const idxInWord = w.indexOf(aLetter);
          if (idxInWord < 0) continue;

          // Check if remaining letters exist in rack
          const needed = {};
          let okCounts = true;
          for (let i = 0; i < w.length; i++) {
            if (i === idxInWord) continue;
            const ch = w[i];
            needed[ch] = (needed[ch] || 0) + 1;
            if ((counts[ch] || 0) < needed[ch]) {
              okCounts = false;
              break;
            }
          }
          if (!okCounts) continue;

          // Check bounds & clean neighbors
          const steps = this.tryAnchorPlacement(player, w, idxInWord, ar, ac, dir);
          if (steps) return steps;
        }
      }
    }

    return null;
  }

  canFormFromCounts(word, counts) {
    const tmp = {};
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      tmp[ch] = (tmp[ch] || 0) + 1;
      if ((counts[ch] || 0) < tmp[ch]) return false;
    }
    return true;
  }

  tryAnchorPlacement(player, word, anchorIdx, ar, ac, dir) {
    const grid = player.grid;
    const dr = dir === 'V' ? 1 : 0;
    const dc = dir === 'H' ? 1 : 0;
    const startR = ar - dr * anchorIdx;
    const startC = ac - dc * anchorIdx;
    const endR = startR + dr * (word.length - 1);
    const endC = startC + dc * (word.length - 1);

    if (startR < 0 || startC < 0 || endR >= GRID_ROWS || endC >= GRID_COLS) return null;

    // Cell before start and after end must be empty
    const beforeR = startR - dr;
    const beforeC = startC - dc;
    if (beforeR >= 0 && beforeC >= 0 && grid[beforeR][beforeC]) return null;
    const afterR = endR + dr;
    const afterC = endC + dc;
    if (afterR < GRID_ROWS && afterC < GRID_COLS && grid[afterR][afterC]) return null;

    // Check every cell along word
    const used = new Set();
    const steps = [];
    for (let i = 0; i < word.length; i++) {
      const r = startR + dr * i;
      const c = startC + dc * i;
      const existing = grid[r][c];
      if (i === anchorIdx) {
        if (!existing || existing.letter !== word[i]) return null;
        continue;
      }
      if (existing) return null;

      // Ensure no perpendicular neighbors on newly placed tiles (keeps crosswords super clean!)
      const pr1 = r + (dir === 'H' ? -1 : 0);
      const pc1 = c + (dir === 'H' ? 0 : -1);
      const pr2 = r + (dir === 'H' ? 1 : 0);
      const pc2 = c + (dir === 'H' ? 0 : 1);
      if (pr1 >= 0 && pc1 >= 0 && grid[pr1][pc1]) return null;
      if (pr2 < GRID_ROWS && pc2 < GRID_COLS && grid[pr2][pc2]) return null;

      const tile = player.rack.find((t) => t.letter === word[i] && !used.has(t.uid));
      if (!tile) return null;
      used.add(tile.uid);
      steps.push({ tile, r, c });
    }

    return steps.length > 0 ? steps : null;
  }
}
