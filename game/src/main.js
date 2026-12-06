// The Last Light of Gullrock — a complete point-and-click adventure.
// Engine: canvas stage, walk-to hotspots, typewriter dialogue, inventory
// strip, objective + hint system, title and ending screens, and ?shot=
// presets that pose the game for its screenshots. Story lives in story.js,
// painting in scenes.js, synthesized sound in audio.js.

import { W, H, SCENE_H, LAYOUT, paintDock, paintCottage, paintLamp, paintEnding, drawWren, drawItemIcon, drawGlint } from './scenes.js';
import { ITEMS, createState, objectiveFor, hintFor, interact, wrongUseLine } from './story.js';
import { startAudio, setAmbience, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let s = createState();
let mode = 'title'; // title | play | ending
let wren = { x: 640, targetX: null, facing: 1, walkPhase: 0, pending: null };
let dialogue = []; // queued {who, text}
let dialogueShown = 0; // characters revealed
let hover = null; // hotspot id under cursor
let mouse = { x: -99, y: -99 };
let fade = 0; // scene transition fade 0..1
let fadeDir = 0;
let pendingScene = null;
let startedAt = 0;
let finishedAt = 0;
let toast = null; // {text, until}
let forcedLabels = [];

const ACCEPTABLE = {
  'dock:door': ['key'],
  'cottage:fireplace': ['matches'],
  'lamp:lampBase': ['oil', 'matches'],
  'lamp:crankSocket': ['crank'],
  'lamp:pulley': ['rope'],
};

function say(lines) {
  dialogue = lines.slice();
  dialogueShown = 0;
  if (lines.length) statusEl.textContent = lines.map((l) => l.text).join(' ');
}

function groundY() {
  return (LAYOUT[s.scene] || LAYOUT.dock).groundY;
}

function hotspots() {
  const layout = LAYOUT[s.scene];
  if (!layout) return [];
  return Object.entries(layout)
    .filter(([id]) => id !== 'groundY')
    .map(([id, box]) => ({ id, ...box }));
}

function hotspotAt(x, y) {
  // Smallest box wins, so the flowerpot beats the cottage behind it.
  const hits = hotspots()
    .filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] || null;
}

function inventorySlots() {
  const slotW = 92;
  const startX = 196;
  return s.inventory.map((item, i) => ({ item, x: startX + i * (slotW + 10), y: 646, w: slotW, h: 64 }));
}

function applyEffect(effect) {
  if (effect.sfx && sfx[effect.sfx]) sfx[effect.sfx]();
  if (effect.give && !s.inventory.includes(effect.give)) {
    s.inventory.push(effect.give);
    toast = { text: `+ ${ITEMS[effect.give].name}`, until: performance.now() + 2200 };
  }
  if (effect.take) {
    s.inventory = s.inventory.filter((i) => i !== effect.take);
    if (s.selected === effect.take) s.selected = null;
  }
  if (effect.lines) say(effect.lines);
  if (effect.goto) {
    pendingScene = effect.goto;
    fadeDir = 1;
  }
  if (effect.win) {
    finishedAt = performance.now();
    setTimeout(() => { mode = 'ending'; setAmbience('end'); }, 2600);
  }
}

function doInteract(id) {
  const key = `${s.scene}:${id}`;
  const acceptable = ACCEPTABLE[key];
  if (s.selected && acceptable && !acceptable.includes(s.selected)) {
    const box = LAYOUT[s.scene][id];
    sfx.denied();
    say([{ who: 'Wren', text: wrongUseLine(s.selected, box.label) }]);
    s.selected = null;
    return;
  }
  if (s.selected && !acceptable) {
    const box = LAYOUT[s.scene][id];
    sfx.denied();
    say([{ who: 'Wren', text: wrongUseLine(s.selected, box.label) }]);
    s.selected = null;
    return;
  }
  const effect = interact(s, id, s.selected);
  if (!effect.refused) s.selected = null;
  applyEffect(effect);
}

function walkTo(x, pending) {
  wren.targetX = Math.max(56, Math.min(W - 56, x));
  wren.pending = pending || null;
  if (Math.abs(wren.targetX - wren.x) < 6) {
    wren.targetX = null;
    if (wren.pending) { const p = wren.pending; wren.pending = null; p(); }
  }
}

function advanceDialogue() {
  if (!dialogue.length) return false;
  const line = dialogue[0];
  if (dialogueShown < line.text.length) {
    dialogueShown = line.text.length;
  } else {
    dialogue.shift();
    dialogueShown = 0;
    sfx.click();
  }
  return true;
}

function startGame() {
  s = createState();
  mode = 'play';
  wren = { x: 640, targetX: null, facing: 1, walkPhase: 0, pending: null };
  startedAt = performance.now();
  startAudio();
  setAmbience('dock');
  say([
    { who: 'Wren', text: 'Dusk, a rising storm, and the Gullrock light dark. The keeper is on the mainland — so tonight, the light is mine.' },
    { who: 'Wren', text: 'The evening ferry steers by that lamp. Click to walk, click glowing things to explore. First: get inside the cottage.' },
  ]);
}

// ---------- input ----------
function toStage(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return { x: (ev.clientX - rect.left - ox) / scale, y: (ev.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointermove', (ev) => {
  mouse = toStage(ev);
  if (mode !== 'play') { hover = null; return; }
  const h = mouse.y < SCENE_H ? hotspotAt(mouse.x, mouse.y) : null;
  hover = h ? h.id : null;
  const overSlot = inventorySlots().some((sl) => mouse.x >= sl.x && mouse.x <= sl.x + sl.w && mouse.y >= sl.y && mouse.y <= sl.y + sl.h);
  canvas.style.cursor = hover || overSlot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toStage(ev);
  startAudio();
  if (mode === 'title') { startGame(); return; }
  if (mode === 'ending') {
    if (p.x > 490 && p.x < 790 && p.y > 470 && p.y < 536) startGame();
    return;
  }
  // top-right buttons
  if (p.y < 58 && p.x > W - 196 && p.x < W - 108) {
    say([{ who: 'Hint', text: hintFor(s) }]);
    return;
  }
  if (p.y < 58 && p.x >= W - 96) {
    const nowMuted = toggleMute();
    toast = { text: nowMuted ? 'Sound off' : 'Sound on', until: performance.now() + 1400 };
    return;
  }
  if (dialogue.length) { advanceDialogue(); return; }
  // inventory
  for (const slot of inventorySlots()) {
    if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
      if (s.selected === slot.item) {
        say([{ who: 'Wren', text: ITEMS[slot.item].examine }]);
        s.selected = null;
      } else {
        s.selected = slot.item;
        sfx.click();
        toast = { text: `${ITEMS[slot.item].name} — click a hotspot to use it`, until: performance.now() + 2000 };
      }
      return;
    }
  }
  if (p.y >= SCENE_H) return;
  const h = hotspotAt(p.x, p.y);
  if (h) {
    sfx.click();
    walkTo(h.standX, () => doInteract(h.id));
  } else {
    s.selected = null;
    walkTo(p.x, null);
  }
});

window.addEventListener('keydown', (ev) => {
  if (mode === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startGame(); return; }
  if (mode !== 'play') return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); advanceDialogue(); }
  else if (ev.key === 'Escape') s.selected = null;
  else if (ev.key === 'h' || ev.key === 'H') say([{ who: 'Hint', text: hintFor(s) }]);
  else if (ev.key === 'm' || ev.key === 'M') toggleMute();
  else if (/^[1-9]$/.test(ev.key)) {
    const item = s.inventory[Number(ev.key) - 1];
    if (item) s.selected = s.selected === item ? null : item;
  }
});

// ---------- drawing ----------
function roundRectPath(x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > maxWidth && line) {
      g.fillText(line, x, y + lines * lineHeight);
      line = word;
      lines++;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) g.fillText(line, x, y + lines * lineHeight);
}

function drawScene(t) {
  if (s.scene === 'dock') paintDock(g, s, t);
  else if (s.scene === 'cottage') paintCottage(g, s, t);
  else if (s.scene === 'lamp') paintLamp(g, s, t);
  else paintEnding(g, s, t);

  if (mode !== 'title') {
    const moving = wren.targetX !== null;
    drawWren(g, wren.x, groundY(), wren.facing, wren.walkPhase, moving, t);
  }

  // hotspot glints + hover label
  if (mode === 'play') {
    for (const h of hotspots()) {
      const isHover = hover === h.id;
      drawGlint(g, h.x + h.w / 2, h.y + 14, t, isHover);
      if (isHover || forcedLabels.includes(h.id)) {
        g.font = 'bold 19px Georgia, serif';
        const label = s.selected ? `Use ${ITEMS[s.selected].name} on ${h.label}` : h.label;
        const tw = g.measureText(label).width + 30;
        const lx = Math.max(8, Math.min(W - tw - 8, h.x + h.w / 2 - tw / 2));
        const ly = Math.max(64, h.y - 44);
        g.fillStyle = 'rgba(16,22,38,0.88)';
        roundRectPath(lx, ly, tw, 34, 17); g.fill();
        g.strokeStyle = '#d9b45c'; g.lineWidth = 2;
        roundRectPath(lx, ly, tw, 34, 17); g.stroke();
        g.fillStyle = '#ffe9a8';
        g.textAlign = 'center';
        g.fillText(label, lx + tw / 2, ly + 23);
      }
    }
  }
}

function drawObjective() {
  g.font = 'bold 18px Georgia, serif';
  const text = `Objective: ${objectiveFor(s)}`;
  const tw = g.measureText(text).width + 36;
  g.fillStyle = 'rgba(16,22,38,0.82)';
  roundRectPath(16, 14, tw, 40, 20); g.fill();
  g.strokeStyle = 'rgba(217,180,92,0.8)'; g.lineWidth = 2;
  roundRectPath(16, 14, tw, 40, 20); g.stroke();
  g.fillStyle = '#f4ecd8';
  g.textAlign = 'left';
  g.fillText(text, 34, 40);
  // hint + sound buttons
  for (const [x, label] of [[W - 196, 'Hint (H)'], [W - 96, isMuted() ? 'Muted' : 'Sound']]) {
    g.fillStyle = 'rgba(16,22,38,0.82)';
    roundRectPath(x, 14, 84, 40, 20); g.fill();
    g.strokeStyle = 'rgba(217,180,92,0.8)';
    roundRectPath(x, 14, 84, 40, 20); g.stroke();
    g.fillStyle = '#ffe9a8';
    g.font = 'bold 16px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(label, x + 42, 40);
  }
}

function drawDialogue() {
  g.fillStyle = 'rgba(13,18,32,0.94)';
  roundRectPath(16, 566, W - 32, 72, 14); g.fill();
  g.strokeStyle = 'rgba(217,180,92,0.65)'; g.lineWidth = 2;
  roundRectPath(16, 566, W - 32, 72, 14); g.stroke();
  if (!dialogue.length) {
    g.fillStyle = 'rgba(244,236,216,0.55)';
    g.font = 'italic 18px Georgia, serif';
    g.textAlign = 'left';
    g.fillText(s.selected
      ? `${ITEMS[s.selected].name} in hand — click where it belongs.`
      : 'Click to walk. Click a glowing hotspot to explore. Select an item below to use it.', 40, 610);
    return;
  }
  const line = dialogue[0];
  if (line.who) {
    g.fillStyle = '#d9b45c';
    g.font = 'bold 17px Georgia, serif';
    g.textAlign = 'left';
    g.fillText(line.who.toUpperCase(), 40, 592);
  }
  g.fillStyle = '#f4ecd8';
  g.font = '21px Georgia, serif';
  wrapText(line.text.slice(0, Math.floor(dialogueShown)), 40, 620, W - 150, 26, 2);
  if (dialogueShown >= line.text.length) {
    g.fillStyle = '#ffe9a8';
    g.font = 'bold 16px Georgia, serif';
    g.textAlign = 'right';
    g.fillText(dialogue.length > 1 ? 'click ▸' : 'click ✓', W - 40, 624);
  }
}

function drawInventory() {
  const gradBar = g.createLinearGradient(0, 642, 0, H);
  gradBar.addColorStop(0, '#1a2236');
  gradBar.addColorStop(1, '#10182a');
  g.fillStyle = gradBar;
  g.fillRect(0, 642, W, H - 642);
  g.fillStyle = '#d9b45c';
  g.font = 'bold 16px Georgia, serif';
  g.textAlign = 'left';
  g.fillText('POCKETS', 28, 680);
  g.fillStyle = 'rgba(244,236,216,0.6)';
  g.font = 'italic 14px Georgia, serif';
  g.fillText('click item,', 28, 700);
  g.fillText('then hotspot', 28, 716 - 4);
  const slots = inventorySlots();
  for (let i = 0; i < 6; i++) {
    const x = 196 + i * 102;
    const slot = slots[i];
    g.fillStyle = slot && s.selected === slot.item ? 'rgba(217,180,92,0.30)' : 'rgba(255,255,255,0.06)';
    roundRectPath(x, 646, 92, 64, 12); g.fill();
    g.strokeStyle = slot && s.selected === slot.item ? '#ffe9a8' : 'rgba(217,180,92,0.4)';
    g.lineWidth = slot && s.selected === slot.item ? 3 : 1.6;
    roundRectPath(x, 646, 92, 64, 12); g.stroke();
    if (slot) {
      drawItemIcon(g, slot.item, x + 46, 668, 44);
      g.fillStyle = '#f4ecd8';
      g.font = 'bold 13px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(ITEMS[slot.item].name, x + 46, 702);
      g.fillStyle = 'rgba(255,233,168,0.8)';
      g.font = 'bold 12px Georgia, serif';
      g.textAlign = 'left';
      g.fillText(String(i + 1), x + 8, 662);
    }
  }
  // scene name, right side
  g.fillStyle = 'rgba(244,236,216,0.75)';
  g.font = 'italic 17px Georgia, serif';
  g.textAlign = 'right';
  const sceneNames = { dock: 'Gullrock harbour', cottage: "The keeper's cottage", lamp: 'The lamp room', end: 'Gullrock, lit' };
  g.fillText(sceneNames[s.scene] || '', W - 28, 684);
  if (toast && performance.now() < toast.until) {
    g.font = 'bold 17px Georgia, serif';
    const tw = g.measureText(toast.text).width + 34;
    g.fillStyle = 'rgba(16,22,38,0.9)';
    roundRectPath(W / 2 - tw / 2, 508, tw, 38, 19); g.fill();
    g.strokeStyle = '#d9b45c'; g.lineWidth = 2;
    roundRectPath(W / 2 - tw / 2, 508, tw, 38, 19); g.stroke();
    g.fillStyle = '#ffe9a8';
    g.textAlign = 'center';
    g.fillText(toast.text, W / 2, 533);
  }
}

function drawTitle(t) {
  paintDock(g, { ...s, lit: false }, t);
  g.fillStyle = 'rgba(8,12,24,0.45)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = '#ffe9a8';
  g.font = 'bold 64px Georgia, serif';
  g.fillText('The Last Light of Gullrock', W / 2, 168);
  g.fillStyle = '#f4ecd8';
  g.font = 'italic 24px Georgia, serif';
  g.fillText('A point-and-click adventure in one stormy evening', W / 2, 212);
  g.font = '20px Georgia, serif';
  wrapText('The keeper is away, the lamp is dark, and the evening ferry is feeling her way home. You are Wren, the apprentice. Light the lamp.',
    W / 2, 268, 820, 30, 3);
  g.font = '18px Georgia, serif';
  g.fillStyle = 'rgba(244,236,216,0.85)';
  g.fillText('Click to walk · click glowing hotspots to explore · select an item, then click where it belongs', W / 2, 372);
  g.fillText('H for a hint · M for sound · 1–6 select pocket items', W / 2, 402);
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  g.fillStyle = `rgba(255,233,168,${pulse})`;
  g.font = 'bold 28px Georgia, serif';
  g.fillText('Click to begin', W / 2, 486);
}

function drawEnding(t) {
  paintEnding(g, s, t);
  g.fillStyle = 'rgba(8,12,24,0.38)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(13,18,32,0.88)';
  roundRectPath(300, 120, 680, 300, 20); g.fill();
  g.strokeStyle = '#d9b45c'; g.lineWidth = 2.4;
  roundRectPath(300, 120, 680, 300, 20); g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#ffe9a8';
  g.font = 'bold 46px Georgia, serif';
  g.fillText('The light is lit.', W / 2, 196);
  g.fillStyle = '#f4ecd8';
  g.font = '21px Georgia, serif';
  wrapText('Gullrock turns its beam across the water, and the evening ferry answers with her horn — safe, and coming home. Biscuit gets his fish. The logbook gets a new line: "Apprentice capable."',
    W / 2, 244, 600, 30, 4);
  const seconds = Math.max(1, Math.round((finishedAt - startedAt) / 1000));
  g.font = 'italic 19px Georgia, serif';
  g.fillStyle = 'rgba(244,236,216,0.85)';
  g.fillText(`Lit in ${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s · ${s.moves} explorations`, W / 2, 392);
  g.fillStyle = 'rgba(217,180,92,0.25)';
  roundRectPath(490, 470, 300, 66, 33); g.fill();
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 2.4;
  roundRectPath(490, 470, 300, 66, 33); g.stroke();
  g.fillStyle = '#ffe9a8';
  g.font = 'bold 24px Georgia, serif';
  g.fillText('Play again', W / 2, 512);
}

// ---------- screenshot presets ----------
function setupShot(name) {
  mode = 'play';
  startedAt = performance.now() - 240000;
  if (name === 'cover') {
    Object.assign(s, { scene: 'dock', talkedGull: true, potLifted: true, hasKey: true, hasRope: true });
    s.inventory = ['key', 'rope'];
    wren.x = 640; wren.facing = 1;
    forcedLabels = ['door', 'flowerpot', 'gull'];
    say([{ who: 'Old gull', text: 'Spare key lives under the flowerpot. Always has. I watch everything.' }]);
    dialogueShown = 999;
  } else if (name === 'cottage') {
    Object.assign(s, { scene: 'cottage', doorOpen: true, hasMatches: true, fireLit: true, cupboardOpen: true, hasOil: true, hasRope: true, talkedCat: true });
    s.inventory = ['matches', 'oil', 'rope'];
    wren.x = 428; wren.facing = 1;
    forcedLabels = ['rug', 'cupboard', 'stairs'];
    say([{ who: 'Wren', text: 'Fire lit, Biscuit relocated to the hearth. Now — what was he sleeping on?' }]);
    dialogueShown = 999;
  } else if (name === 'lamp') {
    Object.assign(s, { scene: 'lamp', doorOpen: true, hasMatches: true, fireLit: true, hasCrank: true, hasOil: true, oilIn: true, crankOn: true, wound: true, hasRope: true });
    s.inventory = ['matches', 'rope'];
    wren.x = 918; wren.facing = -1;
    forcedLabels = ['pulley', 'lampBase', 'logbook'];
    say([{ who: 'Wren', text: 'Oil in, clockwork wound. The shutter pulley rope has snapped — good thing I brought the coil.' }]);
    dialogueShown = 999;
  } else if (name === 'end') {
    Object.assign(s, { scene: 'end', lit: true, shutterOpen: true, oilIn: true, wound: true, moves: 23 });
    s.inventory = ['matches'];
    mode = 'ending';
    finishedAt = startedAt + 372000;
  }
  let frames = 0;
  const mark = () => { if (++frames >= 12) window.__shotReady = true; else requestAnimationFrame(mark); };
  requestAnimationFrame(mark);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  // walking
  if (wren.targetX !== null && mode === 'play') {
    const dx = wren.targetX - wren.x;
    const step = 360 * dt;
    wren.facing = dx >= 0 ? 1 : -1;
    wren.walkPhase += dt * 11;
    if (Math.abs(dx) <= step) {
      wren.x = wren.targetX;
      wren.targetX = null;
      if (wren.pending) { const p = wren.pending; wren.pending = null; p(); }
    } else {
      wren.x += Math.sign(dx) * step;
      if (Math.floor(wren.walkPhase / Math.PI) !== Math.floor((wren.walkPhase - dt * 11) / Math.PI)) sfx.step();
    }
  }
  // typewriter
  if (dialogue.length && dialogueShown < dialogue[0].text.length) {
    dialogueShown += dt * 55;
  }
  // scene fade
  if (fadeDir === 1) {
    fade += dt * 3.2;
    if (fade >= 1) {
      fade = 1;
      s.scene = pendingScene;
      pendingScene = null;
      fadeDir = -1;
      wren.x = s.scene === 'dock' ? 430 : s.scene === 'cottage' ? 240 : 300;
      wren.targetX = null;
      wren.pending = null;
      setAmbience(s.scene);
    }
  } else if (fadeDir === -1) {
    fade -= dt * 3.2;
    if (fade <= 0) { fade = 0; fadeDir = 0; }
  }

  // letterbox to the stage
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  g.setTransform(canvas.width / cw, 0, 0, canvas.height / ch, 0, 0);
  g.fillStyle = '#0b1020';
  g.fillRect(0, 0, cw, ch);
  const scale = Math.min(cw / W, ch / H);
  g.translate((cw - W * scale) / 2, (ch - H * scale) / 2);
  g.scale(scale, scale);

  if (mode === 'title') {
    drawTitle(t);
  } else if (mode === 'ending') {
    drawEnding(t);
  } else {
    drawScene(t);
    drawObjective();
    drawDialogue();
    drawInventory();
  }
  if (fade > 0) {
    g.fillStyle = `rgba(5,8,16,${fade})`;
    g.fillRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}

if (shot) setupShot(shot);
requestAnimationFrame(frame);
