// Painted scenes for The Last Light of Gullrock. Every backdrop is drawn with
// canvas gradients and shapes at run time — no image files — in a 1280x720
// stage: the scene fills the top 560px, dialogue and inventory sit below.
// LAYOUT is the single source of truth for where things stand, so the
// hotspots in story.js always line up with the painting.

export const W = 1280;
export const H = 720;
export const SCENE_H = 560;

export const LAYOUT = {
  dock: {
    groundY: 508,
    door: { x: 296, y: 292, w: 92, h: 216, standX: 352, label: 'Cottage door' },
    flowerpot: { x: 228, y: 452, w: 64, h: 58, standX: 262, label: 'Flowerpot' },
    crate: { x: 512, y: 424, w: 116, h: 88, standX: 572, label: 'Supply crate' },
    gull: { x: 672, y: 300, w: 84, h: 92, standX: 700, label: 'Old gull' },
    rowboat: { x: 96, y: 512, w: 330, h: 48, standX: 260, label: 'Rowboat' },
    lantern: { x: 838, y: 300, w: 56, h: 208, standX: 866, label: 'Harbour lantern' },
    lighthouse: { x: 1010, y: 60, w: 190, h: 448, standX: 1040, label: 'Gullrock light' },
    ferry: { x: 700, y: 288, w: 210, h: 44, standX: 800, label: 'The evening ferry' },
  },
  cottage: {
    groundY: 522,
    fireplace: { x: 84, y: 268, w: 236, h: 254, standX: 300, label: 'Fireplace' },
    mantel: { x: 104, y: 226, w: 196, h: 44, standX: 300, label: 'Mantelpiece' },
    rug: { x: 452, y: 486, w: 330, h: 62, standX: 610, label: 'Worn rug' },
    cat: { x: 548, y: 420, w: 130, h: 84, standX: 610, label: 'Biscuit the cat' },
    desk: { x: 812, y: 356, w: 190, h: 150, standX: 900, label: "Keeper's desk" },
    cupboard: { x: 1036, y: 216, w: 150, h: 300, standX: 1080, label: 'Oil cupboard' },
    stairs: { x: 1196, y: 250, w: 76, h: 272, standX: 1180, label: 'Tower stairs' },
    window: { x: 430, y: 120, w: 170, h: 190, standX: 515, label: 'Storm window' },
  },
  lamp: {
    groundY: 530,
    lens: { x: 496, y: 128, w: 288, h: 300, standX: 640, label: 'The great lens' },
    lampBase: { x: 556, y: 428, w: 168, h: 84, standX: 640, label: 'Oil lamp' },
    crankSocket: { x: 736, y: 420, w: 92, h: 92, standX: 800, label: 'Winding socket' },
    pulley: { x: 592, y: 40, w: 96, h: 88, standX: 640, label: 'Shutter pulley' },
    logbook: { x: 980, y: 372, w: 190, h: 140, standX: 1050, label: 'Logbook' },
    hatch: { x: 70, y: 452, w: 170, h: 74, standX: 220, label: 'Stair hatch' },
    gallery: { x: 1060, y: 130, w: 170, h: 240, standX: 1100, label: 'Gallery window' },
  },
};

function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) gr.addColorStop(at, colour);
  return gr;
}

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function rain(g, t, alpha = 0.35) {
  g.save();
  g.strokeStyle = `rgba(190,210,240,${alpha})`;
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173 + t * 620) % 1420) - 70;
    const y = ((i * 97 + t * 900) % 580) - 10;
    g.moveTo(x, y);
    g.lineTo(x - 7, y + 22);
  }
  g.stroke();
  g.restore();
}

function clouds(g, t, dark = '#2c3550') {
  g.save();
  g.fillStyle = dark;
  for (let i = 0; i < 7; i++) {
    const x = ((i * 260 + t * 14) % 1560) - 140;
    const y = 26 + (i % 3) * 34;
    g.beginPath();
    g.ellipse(x, y, 170, 42, 0, 0, Math.PI * 2);
    g.ellipse(x + 90, y + 14, 130, 34, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function sea(g, t, horizon, bottom) {
  g.fillStyle = grad(g, 0, horizon, 0, bottom, [[0, '#33506e'], [0.5, '#24405e'], [1, '#16283e']]);
  g.fillRect(0, horizon, W, bottom - horizon);
  g.save();
  g.strokeStyle = 'rgba(200,225,250,0.5)';
  g.lineWidth = 2.4;
  for (let row = 0; row < 7; row++) {
    const y = horizon + 14 + row * ((bottom - horizon) / 7);
    g.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x / 55 + t * 2.2 + row * 1.7) * (2 + row);
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.globalAlpha = 0.16 + row * 0.07;
    g.stroke();
  }
  g.restore();
}

function ferrySilhouette(g, t, x, y, scale = 1, lit = true) {
  g.save();
  g.translate(x, y + Math.sin(t * 1.4) * 3);
  g.scale(scale, scale);
  g.fillStyle = '#101827';
  g.beginPath();
  g.moveTo(-95, 18); g.lineTo(95, 18); g.lineTo(74, 38); g.lineTo(-72, 38); g.closePath();
  g.fill();
  g.fillRect(-62, -16, 118, 34);
  g.fillRect(28, -44, 16, 30);
  if (lit) {
    g.fillStyle = '#ffd98a';
    for (let i = 0; i < 7; i++) g.fillRect(-52 + i * 16, -8, 9, 9);
    g.beginPath(); g.arc(36, -52, 4, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function lighthouseTower(g, x, baseY, scale, beamAngle, lit) {
  g.save();
  g.translate(x, baseY);
  g.scale(scale, scale);
  // rocks
  g.fillStyle = '#232b3a';
  g.beginPath();
  g.moveTo(-120, 0); g.lineTo(-70, -52); g.lineTo(-10, -34); g.lineTo(50, -58); g.lineTo(118, 0);
  g.closePath(); g.fill();
  // tapered striped tower
  const stripes = ['#e8e2d4', '#b3402e', '#e8e2d4', '#b3402e', '#e8e2d4'];
  for (let i = 0; i < 5; i++) {
    const y0 = -46 - i * 62;
    const w0 = 54 - i * 5;
    const w1 = 54 - (i + 1) * 5;
    g.fillStyle = stripes[i];
    g.beginPath();
    g.moveTo(-w0, y0); g.lineTo(w0, y0); g.lineTo(w1, y0 - 62); g.lineTo(-w1, y0 - 62);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#1c2434';
  g.fillRect(-40, -372, 80, 16); // gallery floor
  for (let i = -3; i <= 3; i++) g.fillRect(i * 12 - 2, -398, 4, 26);
  g.fillRect(-42, -402, 84, 5);
  // lamp room
  g.fillStyle = lit ? '#ffe9a8' : '#33415c';
  g.fillRect(-27, -442, 54, 42);
  g.strokeStyle = '#141b29'; g.lineWidth = 4;
  g.strokeRect(-27, -442, 54, 42);
  g.beginPath(); g.moveTo(0, -442); g.lineTo(0, -400); g.stroke();
  g.fillStyle = '#141b29';
  g.beginPath();
  g.moveTo(-36, -442); g.lineTo(0, -478); g.lineTo(36, -442); g.closePath(); g.fill();
  if (lit) {
    const bx = 0, by = -421;
    const beam = g.createRadialGradient(bx, by, 4, bx, by, 560);
    beam.addColorStop(0, 'rgba(255,236,170,0.85)');
    beam.addColorStop(1, 'rgba(255,236,170,0)');
    g.save();
    g.translate(bx, by);
    g.rotate(beamAngle);
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(560, -64); g.lineTo(560, 64); g.closePath(); g.fill();
    g.rotate(Math.PI);
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(560, -64); g.lineTo(560, 64); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = 'rgba(255,244,200,0.95)';
    g.beginPath(); g.arc(bx, by, 13, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function paintDock(g, s, t) {
  g.fillStyle = grad(g, 0, 0, 0, 340, [[0, '#1d2745'], [0.65, '#3d4a72'], [1, '#7a6a7e']]);
  g.fillRect(0, 0, W, 340);
  // dusk glow on the horizon
  const glow = g.createRadialGradient(880, 335, 10, 880, 335, 460);
  glow.addColorStop(0, 'rgba(255,170,110,0.5)');
  glow.addColorStop(1, 'rgba(255,170,110,0)');
  g.fillStyle = glow;
  g.fillRect(380, 0, 900, 340);
  clouds(g, t);
  sea(g, t, 330, SCENE_H);
  ferrySilhouette(g, t, 800, 296, 1, true);
  lighthouseTower(g, 1105, 512, 1.02, t * 0.5, s.lit);

  // stone quay
  g.fillStyle = grad(g, 0, 470, 0, SCENE_H, [[0, '#4a4f5e'], [1, '#2e3342']]);
  g.fillRect(0, 470, 1010, SCENE_H - 470);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 2;
  for (let x = 0; x < 1010; x += 92) { g.beginPath(); g.moveTo(x, 472); g.lineTo(x - 26, SCENE_H); g.stroke(); }
  g.beginPath(); g.moveTo(0, 512); g.lineTo(1010, 512); g.stroke();
  // puddle reflections
  g.fillStyle = 'rgba(160,190,230,0.20)';
  for (const [x, y, w] of [[180, 532, 130], [560, 544, 170], [830, 530, 110]]) {
    g.beginPath(); g.ellipse(x, y, w / 2, 8, 0, 0, Math.PI * 2); g.fill();
  }

  // keeper's cottage
  g.fillStyle = '#e6dcc8';
  g.fillRect(48, 268, 372, 242);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(48, 470, 372, 40);
  g.fillStyle = '#5a3b33';
  g.beginPath();
  g.moveTo(28, 272); g.lineTo(234, 168); g.lineTo(440, 272); g.closePath(); g.fill();
  g.fillStyle = '#6d483d';
  for (let i = 0; i < 5; i++) g.fillRect(70 + i * 8, 252 - i * 17, 330 - i * 16, 5);
  g.fillStyle = '#8a8378';
  g.fillRect(330, 150, 40, 74);
  // chimney smoke, blown sideways
  g.fillStyle = 'rgba(220,225,235,0.35)';
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.24 + i * 0.25) % 1;
    g.beginPath();
    g.ellipse(352 + p * 130, 142 - p * 46, 13 + p * 26, 9 + p * 15, 0, 0, Math.PI * 2);
    g.fill();
  }
  // lit window with curtains
  g.fillStyle = '#ffd98a';
  g.fillRect(96, 316, 104, 118);
  g.strokeStyle = '#4a3428'; g.lineWidth = 7; g.strokeRect(96, 316, 104, 118);
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(148, 316); g.lineTo(148, 434); g.moveTo(96, 375); g.lineTo(200, 375); g.stroke();
  g.fillStyle = '#a34a3c';
  g.fillRect(96, 316, 26, 118); g.fillRect(174, 316, 26, 118);
  const winGlow = g.createRadialGradient(148, 375, 8, 148, 375, 150);
  winGlow.addColorStop(0, 'rgba(255,205,120,0.35)');
  winGlow.addColorStop(1, 'rgba(255,205,120,0)');
  g.fillStyle = winGlow;
  g.fillRect(0, 230, 300, 290);
  // door
  const d = LAYOUT.dock.door;
  g.fillStyle = s.doorOpen ? '#241a14' : '#7a4a30';
  g.fillRect(d.x, d.y, d.w, d.h);
  g.strokeStyle = '#4a2e1e'; g.lineWidth = 6; g.strokeRect(d.x, d.y, d.w, d.h);
  if (!s.doorOpen) {
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(d.x + i * 23, d.y + 4); g.lineTo(d.x + i * 23, d.y + d.h - 4); g.stroke(); }
    g.fillStyle = '#d9b45c';
    g.beginPath(); g.arc(d.x + d.w - 16, d.y + 112, 7, 0, Math.PI * 2); g.fill();
    g.fillRect(d.x + d.w - 20, d.y + 126, 8, 14);
  } else {
    g.fillStyle = '#8a5636';
    g.beginPath();
    g.moveTo(d.x, d.y); g.lineTo(d.x - 34, d.y + 22); g.lineTo(d.x - 34, d.y + d.h); g.lineTo(d.x, d.y + d.h);
    g.closePath(); g.fill();
  }
  // sign
  g.fillStyle = '#3d2b1f';
  rr(g, 288, 252, 108, 30, 5); g.fill();
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 17px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('KEEPER', 342, 273);
  // flowerpot (key hides beneath until taken)
  const fp = LAYOUT.dock.flowerpot;
  g.fillStyle = '#b35a3a';
  g.beginPath();
  g.moveTo(fp.x + 6, fp.y + 16); g.lineTo(fp.x + fp.w - 6, fp.y + 16);
  g.lineTo(fp.x + fp.w - 14, fp.y + fp.h); g.lineTo(fp.x + 14, fp.y + fp.h);
  g.closePath(); g.fill();
  g.fillRect(fp.x, fp.y + 4, fp.w, 14);
  g.strokeStyle = '#3f7a44'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(fp.x + 32, fp.y + 6);
    g.quadraticCurveTo(fp.x + 12 + i * 11, fp.y - 22, fp.x + 6 + i * 14, fp.y - 30 - (i % 2) * 8);
    g.stroke();
  }
  g.fillStyle = '#e88bb0';
  for (const [fx, fy] of [[fp.x + 8, fp.y - 34], [fp.x + 34, fp.y - 42], [fp.x + 58, fp.y - 32]]) {
    g.beginPath(); g.arc(fx, fy, 7, 0, Math.PI * 2); g.fill();
  }
  if (s.potLifted && !s.hasKey) drawItemIcon(g, 'key', fp.x + 32, fp.y + 44, 30);

  // supply crate with rope coil on top until taken
  const c = LAYOUT.dock.crate;
  g.fillStyle = '#9a6b42';
  g.fillRect(c.x, c.y, c.w, c.h);
  g.strokeStyle = '#5f3f24'; g.lineWidth = 5; g.strokeRect(c.x, c.y, c.w, c.h);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(c.x, c.y); g.lineTo(c.x + c.w, c.y + c.h);
  g.moveTo(c.x + c.w, c.y); g.lineTo(c.x, c.y + c.h);
  g.stroke();
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 15px Georgia, serif';
  g.fillText('OIL · ROPE', c.x + c.w / 2, c.y + c.h / 2 + 5);
  if (!s.hasRope) drawItemIcon(g, 'rope', c.x + c.w / 2, c.y - 14, 52);

  // gull on its post
  g.fillStyle = '#4c3a2a';
  g.fillRect(706, 386, 14, 124);
  g.fillRect(696, 380, 34, 10);
  drawGull(g, 713, 352, t, s.talkedGull);

  // harbour lantern
  g.fillStyle = '#1e2635';
  g.fillRect(862, 356, 8, 154);
  g.fillRect(846, 336, 40, 8);
  g.fillStyle = '#ffd98a';
  g.fillRect(850, 306, 32, 32);
  g.strokeStyle = '#141b29'; g.lineWidth = 4; g.strokeRect(850, 306, 32, 32);
  g.beginPath(); g.moveTo(844, 306); g.lineTo(866, 288); g.lineTo(888, 306); g.closePath();
  g.fillStyle = '#141b29'; g.fill();
  const lampGlow = g.createRadialGradient(866, 322, 4, 866, 322, 130);
  lampGlow.addColorStop(0, 'rgba(255,210,130,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,210,130,0)');
  g.fillStyle = lampGlow;
  g.fillRect(726, 192, 280, 280);

  // rowboat bobbing in the foreground water
  const bob = Math.sin(t * 1.8) * 4;
  g.save();
  g.translate(262, 528 + bob);
  g.rotate(Math.sin(t * 1.8 + 1) * 0.02);
  g.fillStyle = '#37506b';
  g.beginPath();
  g.moveTo(-168, -16); g.lineTo(168, -16); g.lineTo(128, 26); g.lineTo(-122, 26);
  g.closePath(); g.fill();
  g.fillStyle = '#e8e2d4';
  g.fillRect(-168, -22, 336, 9);
  g.fillStyle = '#9a6b42';
  g.fillRect(-90, -12, 52, 8); g.fillRect(30, -12, 52, 8);
  g.strokeStyle = '#c9a86a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(60, -14); g.lineTo(150, -52); g.stroke();
  g.fillStyle = '#b3402e';
  g.font = 'italic bold 19px Georgia, serif';
  g.fillText('Patience', 0, 16);
  g.restore();

  rain(g, t, 0.3);
}

function drawGull(g, x, y, t, talked) {
  const tilt = talked ? Math.sin(t * 2.4) * 0.16 : Math.sin(t * 0.9) * 0.06;
  g.save();
  g.translate(x, y);
  g.fillStyle = '#e9edf2';
  g.beginPath(); g.ellipse(0, 8, 34, 21, -0.12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c3ccd8';
  g.beginPath(); g.ellipse(-4, 4, 27, 13, -0.25, 0, Math.PI * 2); g.fill();
  g.save();
  g.translate(28, -12);
  g.rotate(tilt);
  g.fillStyle = '#f4f7fa';
  g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8912d';
  g.beginPath(); g.moveTo(12, -3); g.lineTo(36, 2); g.lineTo(12, 7); g.closePath(); g.fill();
  g.fillStyle = '#141b29';
  g.beginPath(); g.arc(5, -4, 3.2, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = '#e8912d'; g.lineWidth = 3.4;
  g.beginPath(); g.moveTo(-4, 27); g.lineTo(-4, 38); g.moveTo(10, 27); g.lineTo(10, 38); g.stroke();
  g.restore();
}

export function paintCottage(g, s, t) {
  g.fillStyle = grad(g, 0, 0, 0, SCENE_H, [[0, '#4a3a30'], [1, '#33271f']]);
  g.fillRect(0, 0, W, SCENE_H);
  // stone wall courses
  g.strokeStyle = 'rgba(0,0,0,0.22)';
  g.lineWidth = 2;
  for (let y = 44; y < 470; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let row = 0; row < 11; row++) {
    for (let x = (row % 2) * 70; x < W; x += 140) {
      g.beginPath(); g.moveTo(x, row * 44); g.lineTo(x, row * 44 + 44); g.stroke();
    }
  }
  // floorboards
  g.fillStyle = grad(g, 0, 470, 0, SCENE_H, [[0, '#6d4c32'], [1, '#4c3421']]);
  g.fillRect(0, 470, W, SCENE_H - 470);
  g.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let x = 0; x < W; x += 86) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x - 30, SCENE_H); g.stroke(); }
  g.beginPath(); g.moveTo(0, 470); g.lineTo(W, 470); g.stroke();

  // storm window with rain on glass and the ferry's lights
  const win = LAYOUT.cottage.window;
  g.fillStyle = grad(g, 0, win.y, 0, win.y + win.h, [[0, '#26324e'], [1, '#42557a']]);
  g.fillRect(win.x, win.y, win.w, win.h);
  ferrySilhouette(g, t, win.x + 86, win.y + 128, 0.42, true);
  g.strokeStyle = 'rgba(200,220,245,0.55)';
  g.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = win.x + ((i * 53) % win.w);
    const y = win.y + ((i * 71 + t * 130) % win.h);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 13); g.stroke();
  }
  g.strokeStyle = '#3d2b1f'; g.lineWidth = 9; g.strokeRect(win.x, win.y, win.w, win.h);
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(win.x + win.w / 2, win.y); g.lineTo(win.x + win.w / 2, win.y + win.h);
  g.moveTo(win.x, win.y + win.h / 2); g.lineTo(win.x + win.w, win.y + win.h / 2);
  g.stroke();
  g.fillStyle = '#a34a3c';
  g.fillRect(win.x - 14, win.y - 16, 34, win.h + 26);
  g.fillRect(win.x + win.w - 20, win.y - 16, 34, win.h + 26);

  // portrait of the old keeper
  g.fillStyle = '#c9a86a';
  g.fillRect(664, 108, 104, 132);
  g.fillStyle = '#2e4059';
  g.fillRect(674, 118, 84, 112);
  g.fillStyle = '#e8c39a';
  g.beginPath(); g.arc(716, 162, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e9edf2';
  g.beginPath(); g.ellipse(716, 196, 26, 20, 0, 0, Math.PI); g.fill();
  g.fillStyle = '#22314a';
  g.fillRect(688, 206, 56, 24);
  g.fillStyle = '#f2e3c2';
  g.font = 'italic 14px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('E. Gullrock, 1962', 716, 258);

  // fireplace + mantel
  const fp = LAYOUT.cottage.fireplace;
  g.fillStyle = '#7d7468';
  g.fillRect(fp.x, fp.y, fp.w, fp.h);
  g.fillStyle = '#655c50';
  for (let y = fp.y + 30; y < fp.y + fp.h; y += 38) g.fillRect(fp.x, y, fp.w, 4);
  g.fillStyle = '#4c3421';
  g.fillRect(fp.x - 14, fp.y - 26, fp.w + 28, 24); // mantel shelf
  g.fillStyle = '#191008';
  g.beginPath();
  g.moveTo(fp.x + 38, fp.y + fp.h);
  g.lineTo(fp.x + 38, fp.y + 96);
  g.quadraticCurveTo(fp.x + fp.w / 2, fp.y + 40, fp.x + fp.w - 38, fp.y + 96);
  g.lineTo(fp.x + fp.w - 38, fp.y + fp.h);
  g.closePath(); g.fill();
  // logs
  g.fillStyle = '#5a3b24';
  for (const [lx, ly, a] of [[150, 496, 0.16], [196, 502, -0.12], [172, 478, 0.05]]) {
    g.save(); g.translate(lx, ly); g.rotate(a);
    rr(g, -52, -11, 104, 22, 10); g.fill();
    g.fillStyle = '#c9a86a';
    g.beginPath(); g.ellipse(52, 0, 8, 11, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = '#5a3b24';
  }
  if (s.fireLit) {
    for (let i = 0; i < 3; i++) {
      const fx = 150 + i * 42;
      const fh = 74 + Math.sin(t * 9 + i * 2.1) * 16;
      const flame = grad(g, 0, 508 - fh, 0, 508, [[0, 'rgba(255,220,130,0.95)'], [0.55, 'rgba(245,140,50,0.9)'], [1, 'rgba(200,60,30,0.85)']]);
      g.fillStyle = flame;
      g.beginPath();
      g.moveTo(fx - 24, 508);
      g.quadraticCurveTo(fx - 20, 508 - fh * 0.6, fx + Math.sin(t * 7 + i) * 7, 508 - fh);
      g.quadraticCurveTo(fx + 20, 508 - fh * 0.6, fx + 24, 508);
      g.closePath(); g.fill();
    }
    const fireGlow = g.createRadialGradient(200, 440, 20, 200, 440, 430);
    fireGlow.addColorStop(0, 'rgba(255,170,80,0.42)');
    fireGlow.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = fireGlow;
    g.fillRect(0, 60, 760, 500);
  }
  // mantel dressing: clock, candle, matches until taken
  g.fillStyle = '#3d2b1f';
  rr(g, 118, 196, 52, 48, 8); g.fill();
  g.fillStyle = '#f2e3c2';
  g.beginPath(); g.arc(144, 220, 19, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#3d2b1f'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(144, 220); g.lineTo(144, 206); g.moveTo(144, 220); g.lineTo(155, 226); g.stroke();
  g.fillStyle = '#e8e2d4';
  g.fillRect(272, 208, 12, 36);
  g.fillStyle = '#ffd98a';
  g.beginPath(); g.ellipse(278, 200, 5, 9 + Math.sin(t * 11) * 2, 0, 0, Math.PI * 2); g.fill();
  if (!s.hasMatches) drawItemIcon(g, 'matches', 222, 228, 44);

  // rug (crank hides under it once the cat moves)
  const rug = LAYOUT.cottage.rug;
  g.fillStyle = '#7a3b3b';
  g.beginPath(); g.ellipse(rug.x + rug.w / 2, rug.y + 34, rug.w / 2, 34, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9a86a'; g.lineWidth = 4;
  g.beginPath(); g.ellipse(rug.x + rug.w / 2, rug.y + 34, rug.w / 2 - 16, 26, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(rug.x + rug.w / 2, rug.y + 34, rug.w / 2 - 44, 17, 0, 0, Math.PI * 2); g.stroke();
  if (s.rugLifted && !s.hasCrank) drawItemIcon(g, 'crank', rug.x + rug.w / 2, rug.y + 30, 58);

  drawCat(g, s.fireLit ? 352 : 612, s.fireLit ? 500 : 492, t, s.fireLit);

  // desk with the keeper's note
  const desk = LAYOUT.cottage.desk;
  g.fillStyle = '#5f4128';
  g.fillRect(desk.x, desk.y + 44, desk.w, 16);
  g.fillRect(desk.x + 10, desk.y + 60, 16, 92);
  g.fillRect(desk.x + desk.w - 26, desk.y + 60, 16, 92);
  g.fillRect(desk.x + 34, desk.y + 66, desk.w - 68, 40);
  g.fillStyle = '#d9b45c';
  g.beginPath(); g.arc(desk.x + desk.w / 2, desk.y + 86, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f4ecd8';
  g.save();
  g.translate(desk.x + 62, desk.y + 38);
  g.rotate(-0.07);
  g.fillRect(-42, -30, 84, 58);
  g.strokeStyle = 'rgba(70,60,50,0.7)'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-32, -16 + i * 12); g.lineTo(30 - (i % 2) * 14, -16 + i * 12); g.stroke(); }
  g.restore();
  // desk lamp
  g.fillStyle = '#2e5e4e';
  g.beginPath(); g.moveTo(desk.x + 138, desk.y + 44); g.lineTo(desk.x + 156, desk.y + 2); g.lineTo(desk.x + 186, desk.y + 14); g.lineTo(desk.x + 164, desk.y + 44); g.closePath(); g.fill();
  const deskGlow = g.createRadialGradient(desk.x + 150, desk.y + 30, 4, desk.x + 150, desk.y + 30, 130);
  deskGlow.addColorStop(0, 'rgba(255,220,150,0.4)');
  deskGlow.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = deskGlow;
  g.fillRect(desk.x, desk.y - 90, 260, 220);

  // oil cupboard
  const cup = LAYOUT.cottage.cupboard;
  g.fillStyle = '#4e5e52';
  g.fillRect(cup.x, cup.y, cup.w, cup.h);
  g.strokeStyle = '#2e3a32'; g.lineWidth = 6; g.strokeRect(cup.x, cup.y, cup.w, cup.h);
  if (s.cupboardOpen) {
    g.fillStyle = '#1d2620';
    g.fillRect(cup.x + 10, cup.y + 10, cup.w - 20, cup.h - 20);
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = cup.y + 92 + shelf * 92;
      g.fillStyle = '#5f4128';
      g.fillRect(cup.x + 10, sy, cup.w - 20, 8);
      for (let i = 0; i < 3; i++) {
        if (shelf === 1 && i === 1 && s.hasOil) continue;
        drawItemIcon(g, 'oil', cup.x + 38 + i * 42, sy - 26, 40);
      }
    }
    g.fillStyle = '#41544a';
    g.beginPath();
    g.moveTo(cup.x, cup.y); g.lineTo(cup.x - 40, cup.y + 26); g.lineTo(cup.x - 40, cup.y + cup.h); g.lineTo(cup.x, cup.y + cup.h);
    g.closePath(); g.fill();
  } else {
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(cup.x + cup.w / 2, cup.y); g.lineTo(cup.x + cup.w / 2, cup.y + cup.h); g.stroke();
    g.fillStyle = '#d9b45c';
    g.beginPath(); g.arc(cup.x + cup.w / 2 - 14, cup.y + 150, 6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cup.x + cup.w / 2 + 14, cup.y + 150, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2e3c2';
    g.font = 'bold 16px Georgia, serif';
    g.fillText('LAMP OIL', cup.x + cup.w / 2, cup.y + 44);
  }

  // tower stairs door
  const st = LAYOUT.cottage.stairs;
  g.fillStyle = '#241a14';
  g.fillRect(st.x, st.y, st.w, st.h);
  g.strokeStyle = '#4a3428'; g.lineWidth = 6; g.strokeRect(st.x, st.y, st.w, st.h);
  g.fillStyle = '#6d4c32';
  for (let i = 0; i < 6; i++) g.fillRect(st.x + 8 + i * 4, st.y + st.h - 26 - i * 38, st.w - 16 - i * 4, 10);
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 14px Georgia, serif';
  g.fillText('TOWER', st.x + st.w / 2, st.y - 12);

  // warm room vignette
  const vig = g.createRadialGradient(640, 300, 260, 640, 300, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  g.fillStyle = vig;
  g.fillRect(0, 0, W, SCENE_H);
}

function drawCat(g, x, y, t, awake) {
  const breathe = Math.sin(t * 2) * 1.6;
  g.save();
  g.translate(x, y);
  g.fillStyle = '#3a3f4a';
  g.beginPath(); g.ellipse(0, 0, 52, 24 + breathe * 0.4, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(46, -14, 21, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(30, -28); g.lineTo(34, -46); g.lineTo(46, -32);
  g.moveTo(52, -32); g.lineTo(64, -44); g.lineTo(64, -26);
  g.closePath(); g.fill();
  g.fillStyle = '#e8a0b4';
  g.beginPath(); g.moveTo(35, -33); g.lineTo(37, -42); g.lineTo(43, -33); g.closePath(); g.fill();
  // tail curl, tip flicking when awake
  g.strokeStyle = '#3a3f4a'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-48, 6);
  g.quadraticCurveTo(-78, 2, -72, -22 + (awake ? Math.sin(t * 3.2) * 7 : 0));
  g.stroke();
  g.strokeStyle = '#565e6e'; g.lineWidth = 5;
  for (const sx of [-24, -6, 12]) { g.beginPath(); g.moveTo(sx, -20); g.lineTo(sx + 4, 2); g.stroke(); }
  if (awake) {
    g.fillStyle = '#ffd98a';
    g.beginPath(); g.ellipse(40, -16, 4.4, 5.6, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(55, -16, 4.4, 5.6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#141b29';
    g.fillRect(39, -21, 2, 10); g.fillRect(54, -21, 2, 10);
  } else {
    g.strokeStyle = '#141b29'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(40, -15, 5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.beginPath(); g.arc(55, -15, 5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(220,230,245,0.85)';
    g.font = 'italic bold 19px Georgia, serif';
    g.textAlign = 'left';
    const zp = (t * 0.5) % 1;
    g.globalAlpha = 1 - zp;
    g.fillText('z', 66 + zp * 16, -44 - zp * 26);
    g.globalAlpha = 1;
  }
  g.fillStyle = '#e8a0b4';
  g.beginPath(); g.moveTo(63, -9); g.lineTo(68, -9); g.lineTo(65.5, -5); g.closePath(); g.fill();
  g.restore();
}

export function paintLamp(g, s, t) {
  // curved glass wall: storm sea all around
  g.fillStyle = grad(g, 0, 0, 0, 360, [[0, '#1d2745'], [1, '#54648c']]);
  g.fillRect(0, 0, W, 360);
  clouds(g, t, '#232c46');
  sea(g, t, 318, 470);
  ferrySilhouette(g, t, s.lit ? 300 : 920, 288, 0.9, true);
  // mullions
  g.fillStyle = '#141b29';
  for (let x = 40; x < W; x += 156) g.fillRect(x, 0, 14, 470);
  g.fillRect(0, 0, W, 26);
  g.fillRect(0, 452, W, 20);
  rain(g, t, 0.22);
  // iron floor
  g.fillStyle = grad(g, 0, 470, 0, SCENE_H, [[0, '#39424f'], [1, '#232a35']]);
  g.fillRect(0, 470, W, SCENE_H - 470);
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.lineWidth = 2;
  for (let x = 0; x < W; x += 104) { g.beginPath(); g.moveTo(x, 472); g.lineTo(x - 34, SCENE_H); g.stroke(); }
  g.beginPath(); g.moveTo(0, 516); g.lineTo(W, 516); g.stroke();

  // shutter over the lens until the rope pulls it clear
  const lens = LAYOUT.lamp.lens;
  // pedestal and oil lamp
  g.fillStyle = '#2c3542';
  g.beginPath();
  g.moveTo(560, 512); g.lineTo(588, 428); g.lineTo(692, 428); g.lineTo(720, 512);
  g.closePath(); g.fill();
  g.fillStyle = '#c9a86a';
  g.fillRect(584, 420, 112, 12);
  // burner flame
  if (s.lit) {
    const fh = 66 + Math.sin(t * 8) * 7;
    const flame = grad(g, 0, 420 - fh, 0, 420, [[0, 'rgba(255,246,200,1)'], [0.5, 'rgba(255,190,90,0.95)'], [1, 'rgba(240,120,40,0.9)']]);
    g.fillStyle = flame;
    g.beginPath();
    g.moveTo(616, 420);
    g.quadraticCurveTo(622, 420 - fh * 0.6, 640, 420 - fh);
    g.quadraticCurveTo(658, 420 - fh * 0.6, 664, 420);
    g.closePath(); g.fill();
  } else if (s.oilIn) {
    g.fillStyle = '#8a6a3a';
    g.beginPath(); g.ellipse(640, 416, 17, 6, 0, 0, Math.PI * 2); g.fill();
  }
  // Fresnel lens: concentric brass-and-glass rings
  const cx = lens.x + lens.w / 2;
  const cy = lens.y + lens.h / 2;
  const lensGlow = s.lit
    ? g.createRadialGradient(cx, cy, 10, cx, cy, 520)
    : g.createRadialGradient(cx, cy, 10, cx, cy, 240);
  lensGlow.addColorStop(0, s.lit ? 'rgba(255,238,180,0.95)' : 'rgba(190,215,245,0.30)');
  lensGlow.addColorStop(1, 'rgba(255,238,180,0)');
  g.fillStyle = lensGlow;
  g.fillRect(cx - 540, cy - 540, 1080, 1080);
  for (let i = 5; i >= 1; i--) {
    const rx = i * 27;
    const ry = i * 29;
    g.fillStyle = s.lit
      ? `rgba(255,${214 + i * 6},140,${0.55 + (5 - i) * 0.09})`
      : `rgba(150,190,225,${0.20 + (5 - i) * 0.07})`;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#a8823f'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  }
  // vertical prism bars + frame
  g.strokeStyle = '#8a6a30'; g.lineWidth = 6;
  for (const bx of [-108, -54, 0, 54, 108]) {
    g.beginPath(); g.moveTo(cx + bx, cy - 142); g.lineTo(cx + bx, cy + 142); g.stroke();
  }
  g.strokeStyle = '#5f4a22'; g.lineWidth = 12;
  rr(g, lens.x + 6, lens.y + 2, lens.w - 12, lens.h - 4, 26); g.stroke();
  // rotating beam once lit
  if (s.lit) {
    g.save();
    g.translate(cx, cy);
    g.rotate(Math.sin(t * 0.55) * 0.5);
    const beam = g.createLinearGradient(0, 0, 760, 0);
    beam.addColorStop(0, 'rgba(255,240,190,0.75)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = beam;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -86); g.lineTo(760, 86); g.closePath(); g.fill();
    g.rotate(Math.PI);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -86); g.lineTo(760, 86); g.closePath(); g.fill();
    g.restore();
  }
  // storm shutter: covers the top of the lens until pulled open
  const shutterH = s.shutterOpen ? 26 : 168;
  g.fillStyle = '#46536a';
  rr(g, lens.x - 8, lens.y - 16, lens.w + 16, shutterH, 10); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
  for (let y = lens.y + 8; y < lens.y - 16 + shutterH; y += 24) {
    g.beginPath(); g.moveTo(lens.x - 4, y); g.lineTo(lens.x + lens.w + 4, y); g.stroke();
  }
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 15px Georgia, serif';
  g.textAlign = 'center';
  if (!s.shutterOpen) g.fillText('STORM SHUTTER', cx, lens.y + 62);
  // pulley and rope
  const pul = LAYOUT.lamp.pulley;
  g.strokeStyle = '#141b29'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, pul.y + 30); g.stroke();
  g.fillStyle = '#8a6a3a';
  g.beginPath(); g.arc(cx, pul.y + 44, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5f4a22';
  g.beginPath(); g.arc(cx, pul.y + 44, 9, 0, Math.PI * 2); g.fill();
  if (s.ropeOn) {
    g.strokeStyle = '#c9a86a'; g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx - 22, pul.y + 44);
    g.lineTo(cx - 22, lens.y - 12);
    g.moveTo(cx + 22, pul.y + 44);
    g.quadraticCurveTo(cx + 96, 220, cx + 92, 356);
    g.stroke();
    drawItemIcon(g, 'rope', cx + 92, 372, 40);
  } else {
    g.strokeStyle = 'rgba(201,168,106,0.75)'; g.lineWidth = 4;
    g.setLineDash([7, 7]);
    g.beginPath(); g.moveTo(cx - 22, pul.y + 44); g.lineTo(cx - 22, lens.y - 12); g.stroke();
    g.setLineDash([]);
  }
  // winding socket and crank
  const sock = LAYOUT.lamp.crankSocket;
  g.fillStyle = '#2c3542';
  rr(g, sock.x, sock.y + 18, 64, 74, 10); g.fill();
  g.fillStyle = '#141b29';
  g.beginPath(); g.arc(sock.x + 32, sock.y + 52, 15, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c9a86a'; g.lineWidth = 4;
  g.beginPath(); g.arc(sock.x + 32, sock.y + 52, 15, 0, Math.PI * 2); g.stroke();
  if (s.crankOn) {
    const a = s.wound ? 2.4 : 0.7 + Math.sin(t * 1.2) * 0.05;
    drawCrankAt(g, sock.x + 32, sock.y + 52, 46, a);
  }
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 14px Georgia, serif';
  g.fillText('WIND', sock.x + 32, sock.y + 112);

  // logbook desk
  const lb = LAYOUT.lamp.logbook;
  g.fillStyle = '#5f4128';
  g.fillRect(lb.x, lb.y + 52, lb.w, 14);
  g.fillRect(lb.x + 12, lb.y + 66, 14, 74);
  g.fillRect(lb.x + lb.w - 26, lb.y + 66, 14, 74);
  g.fillStyle = '#f4ecd8';
  g.save();
  g.translate(lb.x + lb.w / 2, lb.y + 44);
  g.rotate(0.03);
  g.fillRect(-66, -26, 132, 52);
  g.strokeStyle = 'rgba(70,60,50,0.75)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 26); g.stroke();
  for (let i = 0; i < 4; i++) {
    g.beginPath(); g.moveTo(-56, -14 + i * 11); g.lineTo(-10, -14 + i * 11); g.stroke();
    g.beginPath(); g.moveTo(10, -14 + i * 11); g.lineTo(52 - (i % 2) * 16, -14 + i * 11); g.stroke();
  }
  g.restore();
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 14px Georgia, serif';
  g.fillText('LOGBOOK', lb.x + lb.w / 2, lb.y + 18);

  // stair hatch
  const hatch = LAYOUT.lamp.hatch;
  g.fillStyle = '#1a212d';
  rr(g, hatch.x, hatch.y, hatch.w, hatch.h, 8); g.fill();
  g.strokeStyle = '#46536a'; g.lineWidth = 5;
  rr(g, hatch.x, hatch.y, hatch.w, hatch.h, 8); g.stroke();
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 6;
  g.beginPath(); g.arc(hatch.x + hatch.w / 2, hatch.y + hatch.h / 2, 17, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f2e3c2';
  g.font = 'bold 13px Georgia, serif';
  g.fillText('DOWN', hatch.x + hatch.w / 2, hatch.y - 10);
}

function drawCrankAt(g, x, y, size, angle) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.strokeStyle = '#8a8f99'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(size, 0); g.stroke();
  g.strokeStyle = '#5a3b24'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(size, 0); g.lineTo(size, 30); g.stroke();
  g.fillStyle = '#c9a86a';
  g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function paintEnding(g, s, t) {
  g.fillStyle = grad(g, 0, 0, 0, 360, [[0, '#141d38'], [1, '#3d4a72']]);
  g.fillRect(0, 0, W, 360);
  g.fillStyle = 'rgba(240,245,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 181) % W;
    const y = (i * 67) % 240;
    g.globalAlpha = 0.35 + ((i * 37) % 10) / 16;
    g.fillRect(x, y, 2.4, 2.4);
  }
  g.globalAlpha = 1;
  // moon breaking through
  g.fillStyle = '#f4ecd8';
  g.beginPath(); g.arc(1086, 92, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(190,195,210,0.6)';
  g.beginPath(); g.arc(1072, 80, 9, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(1100, 106, 7, 0, Math.PI * 2); g.fill();
  clouds(g, t, 'rgba(35,44,70,0.85)');
  sea(g, t, 336, H);
  ferrySilhouette(g, t, 330 + Math.sin(t * 0.2) * 24, 302, 1.15, true);
  lighthouseTower(g, 760, 548, 1.18, t * 0.55, true);
  // beam glitter path on the water
  g.fillStyle = 'rgba(255,236,170,0.20)';
  g.beginPath();
  g.moveTo(742, 360); g.lineTo(782, 360); g.lineTo(900, SCENE_H); g.lineTo(600, SCENE_H);
  g.closePath(); g.fill();
  // cottage window still warm
  g.fillStyle = '#e6dcc8';
  g.fillRect(64, 396, 220, 150);
  g.fillStyle = '#5a3b33';
  g.beginPath(); g.moveTo(48, 400); g.lineTo(174, 330); g.lineTo(300, 400); g.closePath(); g.fill();
  g.fillStyle = '#ffd98a';
  g.fillRect(108, 432, 56, 64);
  g.strokeStyle = '#4a3428'; g.lineWidth = 5; g.strokeRect(108, 432, 56, 64);
  // cat silhouette in the window
  g.fillStyle = '#2a2f3a';
  g.beginPath(); g.ellipse(136, 484, 17, 11, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(150, 472, 9, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(143, 466); g.lineTo(145, 456); g.lineTo(150, 464); g.moveTo(152, 464); g.lineTo(158, 456); g.lineTo(158, 466); g.closePath(); g.fill();
}

// Wren, the keeper's apprentice: yellow oilskin, hood, lantern in hand.
export function drawWren(g, x, groundY, facing, walkPhase, moving, t) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 2) * 1.4;
  const y = groundY - bob;
  g.save();
  g.translate(x, y);
  // ground shadow
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(0, bob + 3, 34, 8, 0, 0, Math.PI * 2); g.fill();
  g.scale(facing, 1);
  const swing = moving ? Math.sin(walkPhase) * 17 : 0;
  // boots and legs
  g.strokeStyle = '#2c3444'; g.lineWidth = 13; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -52); g.lineTo(-6 + swing, -8); g.stroke();
  g.beginPath(); g.moveTo(6, -52); g.lineTo(8 - swing, -8); g.stroke();
  g.fillStyle = '#1c2434';
  rr(g, -16 + swing, -13, 24, 11, 4); g.fill();
  rr(g, -2 - swing, -13, 24, 11, 4); g.fill();
  // oilskin coat
  const coat = grad(g, 0, -138, 0, -44, [[0, '#f2b63c'], [1, '#d98f26']]);
  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(-21, -132);
  g.quadraticCurveTo(0, -144, 21, -132);
  g.lineTo(27, -48);
  g.quadraticCurveTo(0, -38, -27, -48);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,70,10,0.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(3, -134); g.lineTo(5, -46); g.stroke();
  g.fillStyle = '#8a5a18';
  for (const by of [-116, -96, -76]) { g.beginPath(); g.arc(9, by, 3.4, 0, Math.PI * 2); g.fill(); }
  g.fillRect(-25, -84, 51, 9); // belt
  g.fillStyle = '#d9b45c';
  g.fillRect(-4, -85, 13, 11);
  // back arm
  g.strokeStyle = '#d98f26'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-17, -124); g.quadraticCurveTo(-30, -96, -24 + (moving ? -swing * 0.5 : 0), -70); g.stroke();
  // head and hood
  g.fillStyle = '#e8b48c';
  g.beginPath(); g.arc(4, -152, 19, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#6d3b26'; // hair fringe
  g.beginPath(); g.ellipse(2, -164, 17, 10, -0.15, Math.PI, Math.PI * 2); g.fill();
  g.strokeStyle = '#f2b63c'; g.lineWidth = 10;
  g.beginPath(); g.arc(0, -152, 24, Math.PI * 0.72, Math.PI * 1.78); g.stroke();
  g.fillStyle = '#2a1c12';
  g.beginPath(); g.arc(14, -152, 2.8, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#b4713e'; g.lineWidth = 2.4;
  g.beginPath(); g.arc(13, -143, 6, 0.15 * Math.PI, 0.75 * Math.PI); g.stroke();
  g.fillStyle = 'rgba(232,130,110,0.55)';
  g.beginPath(); g.ellipse(17, -145, 5, 3.4, 0, 0, Math.PI * 2); g.fill();
  // front arm holding the lantern out
  const sway = moving ? Math.sin(walkPhase) * 4 : Math.sin(t * 2.2) * 2;
  g.strokeStyle = '#eda92f'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(17, -124); g.quadraticCurveTo(36, -104, 42, -84 + sway * 0.4); g.stroke();
  const lx = 46;
  const ly = -66 + sway;
  const glow = g.createRadialGradient(lx, ly, 3, lx, ly, 96);
  glow.addColorStop(0, 'rgba(255,216,140,0.55)');
  glow.addColorStop(1, 'rgba(255,216,140,0)');
  g.fillStyle = glow;
  g.fillRect(lx - 96, ly - 96, 192, 192);
  g.strokeStyle = '#3a2c1c'; g.lineWidth = 3.4;
  g.beginPath(); g.moveTo(42, -84 + sway * 0.4); g.lineTo(lx, ly - 20); g.stroke();
  g.fillStyle = '#2c3444';
  rr(g, lx - 13, ly - 20, 26, 7, 3); g.fill();
  rr(g, lx - 13, ly + 13, 26, 7, 3); g.fill();
  g.fillStyle = '#ffd98a';
  g.fillRect(lx - 10, ly - 13, 20, 26);
  g.fillStyle = '#fff3cf';
  g.beginPath(); g.ellipse(lx, ly, 5, 9 + Math.sin(t * 10) * 1.6, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawItemIcon(g, item, x, y, size) {
  g.save();
  g.translate(x, y);
  const u = size / 48;
  g.scale(u, u);
  g.lineCap = 'round';
  if (item === 'key') {
    g.strokeStyle = '#d9b45c'; g.lineWidth = 6;
    g.beginPath(); g.arc(-11, 0, 10, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-2, 0); g.lineTo(20, 0); g.stroke();
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(13, 0); g.lineTo(13, 10); g.moveTo(20, 0); g.lineTo(20, 13); g.stroke();
    g.fillStyle = '#f2d98c';
    g.beginPath(); g.arc(-14, -4, 3, 0, Math.PI * 2); g.fill();
  } else if (item === 'rope') {
    g.strokeStyle = '#c9a86a'; g.lineWidth = 6;
    for (const r of [17, 11.5, 6]) { g.beginPath(); g.ellipse(0, 2, r, r * 0.78, 0, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(14, 12); g.quadraticCurveTo(26, 16, 24, 4); g.stroke();
  } else if (item === 'matches') {
    g.fillStyle = '#b3402e';
    rr(g, -20, -12, 40, 24, 4); g.fill();
    g.fillStyle = '#f2e3c2';
    rr(g, -20, -12, 40, 9, 4); g.fill();
    g.strokeStyle = '#e8c39a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-8, 8); g.lineTo(12, -16); g.stroke();
    g.fillStyle = '#ffd98a';
    g.beginPath(); g.ellipse(14, -19, 4.6, 7.5, 0.5, 0, Math.PI * 2); g.fill();
  } else if (item === 'oil') {
    g.fillStyle = '#7a8a99';
    rr(g, -13, -6, 26, 26, 5); g.fill();
    g.fillRect(-6, -18, 12, 12);
    g.fillStyle = '#b3402e';
    g.fillRect(-7, -23, 14, 7);
    g.strokeStyle = '#54626e'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(13, -2); g.quadraticCurveTo(24, 4, 13, 14); g.stroke();
    g.fillStyle = '#f2e3c2';
    g.font = 'bold 11px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('OIL', 0, 12);
  } else if (item === 'crank') {
    drawCrankAt(g, -8, 6, 30, -0.7);
  }
  g.restore();
}

// A soft pulsing glint so hotspots read as usable at a glance.
export function drawGlint(g, x, y, t, strong = false) {
  const p = 0.55 + Math.sin(t * 3.4 + x * 0.01) * 0.3;
  g.save();
  g.globalAlpha = strong ? 1 : p;
  g.fillStyle = '#ffe9a8';
  g.translate(x, y);
  g.rotate(t * 1.4);
  const r = strong ? 11 : 8;
  g.beginPath();
  g.moveTo(0, -r); g.quadraticCurveTo(2.4, -2.4, r, 0); g.quadraticCurveTo(2.4, 2.4, 0, r);
  g.quadraticCurveTo(-2.4, 2.4, -r, 0); g.quadraticCurveTo(-2.4, -2.4, 0, -r);
  g.closePath(); g.fill();
  g.restore();
}
