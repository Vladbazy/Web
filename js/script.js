(() => {
'use strict';
const $ = s => document.querySelector(s);
const TAU = Math.PI * 2;

/* ================= Хранилище (с защитой от ошибок) ================= */
const store = {
  get(key, def){ try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch(e){ return def; } },
  set(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch(e){ return false; } }
};

/* ================= Шрифты ================= */
const FONTS = {
  oswald:   {label:'Oswald (как Impact)', css:'Oswald, Impact, "Arial Narrow", sans-serif', w:700},
  russo:    {label:'Russo One',           css:'"Russo One", sans-serif', w:400},
  rubik:    {label:'Rubik Black',         css:'Rubik, sans-serif', w:900},
  comfortaa:{label:'Comfortaa',           css:'Comfortaa, sans-serif', w:700},
  pacifico: {label:'Pacifico',            css:'Pacifico, cursive', w:400},
  mono:     {label:'PT Mono',             css:'"PT Mono", monospace', w:400},
};
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/* ================= Слои ================= */
let uid = 0;
const T = (text, x, y, o = {}) => Object.assign({
  id:++uid, type:'text', text, x, y, size:44, font:'oswald', color:'#ffffff',
  strokeColor:'#000000', stroke:.16, upper:true, align:'center', rot:0, maxW:.92
}, o);
const S = (emoji, x, y, o = {}) => Object.assign({id:++uid, type:'sticker', text:emoji, x, y, size:90, rot:0, maxW:1, align:'center'}, o);

/* ================= Утилиты рисования ================= */
function ell(c, x, y, rx, ry, fill, stroke, lw = 6, rot = 0){
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill){ c.fillStyle = fill; c.fill(); }
  if (stroke){ c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
function circle(c, x, y, r, fill, stroke, lw){ ell(c, x, y, r, r, fill, stroke, lw); }
function poly(c, pts, fill, stroke, lw = 6){
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  if (fill){ c.fillStyle = fill; c.fill(); }
  if (stroke){ c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
function rr(c, x, y, w, h, r, fill, stroke, lw = 6){
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  if (fill){ c.fillStyle = fill; c.fill(); }
  if (stroke){ c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
}
function line(c, pts, color, lw, cap = 'round'){
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.lineCap = cap; c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = color; c.stroke();
}
function drop(c, x, y, s = 1){
  c.beginPath(); c.moveTo(x, y - 22*s);
  c.bezierCurveTo(x + 16*s, y - 2*s, x + 14*s, y + 14*s, x, y + 14*s);
  c.bezierCurveTo(x - 14*s, y + 14*s, x - 16*s, y - 2*s, x, y - 22*s);
  c.fillStyle = '#4cc9f0'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1d3557'; c.stroke();
}
function sparkle(c, x, y, r, color = '#ffd60a'){
  c.beginPath();
  for (let i = 0; i < 8; i++){
    const a = i * Math.PI / 4, rad = i % 2 ? r * .35 : r;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath(); c.fillStyle = color; c.fill();
}
function mulberry32(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ================= Шаблоны (оригинальные рисунки) ================= */
const OUT = '#2b2118';

function drawCat(c, w, h){
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#b8a4ff'); g.addColorStop(1, '#ffb3d1');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.font = '90px "Russo One", sans-serif'; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  [[90, 210, -.3], [510, 190, .25], [525, 430, .15], [78, 440, -.2]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); c.fillText('?', 0, 0); c.restore(); });
  c.restore();
  ell(c, 300, 650, 230, 190, '#f4a259', OUT);
  poly(c, [[150, 275], [175, 105], [270, 215]], '#f4a259', OUT);
  poly(c, [[450, 275], [425, 105], [330, 215]], '#f4a259', OUT);
  poly(c, [[180, 245], [190, 145], [245, 215]], '#ffb4c2');
  poly(c, [[420, 245], [410, 145], [355, 215]], '#ffb4c2');
  ell(c, 300, 345, 178, 150, '#f4a259', OUT);
  [-42, 0, 42].forEach(k => line(c, [[300 + k, 205], [300 + k * 1.15, 232], [300 + k, 258]], '#d9782b', 10));
  ell(c, 205, 405, 32, 18, 'rgba(255,110,140,.45)');
  ell(c, 395, 405, 32, 18, 'rgba(255,110,140,.45)');
  ell(c, 235, 328, 44, 50, '#fff', OUT, 5);
  ell(c, 368, 335, 44, 30, '#fff', OUT, 5);
  circle(c, 254, 336, 20, '#1b1b1b'); circle(c, 386, 338, 15, '#1b1b1b');
  circle(c, 260, 328, 6, '#fff'); circle(c, 391, 333, 5, '#fff');
  c.beginPath(); c.moveTo(188, 255); c.quadraticCurveTo(235, 215, 282, 250); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = OUT; c.stroke();
  line(c, [[325, 296], [412, 284]], OUT, 9);
  poly(c, [[284, 382], [316, 382], [300, 398]], '#ff7a93', OUT, 3);
  c.beginPath(); c.moveTo(268, 420); c.quadraticCurveTo(284, 432, 300, 414); c.quadraticCurveTo(316, 398, 334, 414);
  c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
  [[[215, 398], [105, 382]], [[215, 412], [100, 425]], [[385, 398], [495, 382]], [[385, 412], [500, 425]]].forEach(p => line(c, p, OUT, 3));
}

function drawButtons(c, w, h){
  c.fillStyle = '#cfe8ff'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 40){ c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x, 0, 18, h); }
  rr(c, 55, 50, 490, 250, 24, '#9aa5b1', '#2b2d42');
  [[78, 72], [522, 72], [78, 278], [522, 278]].forEach(([x, y]) => circle(c, x, y, 7, '#6c757d', '#2b2d42', 3));
  const button = (cx, cy) => {
    ell(c, cx, cy + 24, 90, 46, '#7a0c14', '#2b2d42', 5);
    c.fillStyle = '#7a0c14'; c.fillRect(cx - 90, cy, 180, 24);
    line(c, [[cx - 90, cy], [cx - 90, cy + 24]], '#2b2d42', 5, 'butt');
    line(c, [[cx + 90, cy], [cx + 90, cy + 24]], '#2b2d42', 5, 'butt');
    ell(c, cx, cy, 90, 46, '#ef233c', '#2b2d42', 5);
    ell(c, cx - 28, cy - 16, 32, 10, 'rgba(255,255,255,.5)');
  };
  button(185, 160); button(415, 160);
  circle(c, 300, 480, 118, '#ffd3a5', '#2b2d42', 6);
  line(c, [[232, 432], [280, 414]], '#2b2d42', 8);
  line(c, [[320, 414], [368, 432]], '#2b2d42', 8);
  circle(c, 258, 458, 13, '#222'); circle(c, 342, 458, 13, '#222');
  circle(c, 262, 453, 4, '#fff'); circle(c, 346, 453, 4, '#fff');
  c.beginPath(); c.moveTo(255, 528);
  for (let i = 1; i <= 6; i++) c.lineTo(255 + i * 15, 528 + (i % 2 ? -9 : 0));
  c.lineWidth = 6; c.strokeStyle = '#2b2d42'; c.lineJoin = 'round'; c.stroke();
  drop(c, 196, 425, 1.1); drop(c, 410, 400); drop(c, 222, 492, .8); drop(c, 395, 470, .7);
}

function drawExpect(c, w, h){
  c.fillStyle = '#d8f3dc'; c.fillRect(0, 0, w / 2, h);
  c.fillStyle = '#f3e1cf'; c.fillRect(w / 2, 0, w / 2, h);
  // идеальный торт
  ell(c, 150, 470, 125, 24, '#fff', '#333', 4);
  rr(c, 62, 360, 176, 105, 12, '#ff8fab', OUT, 5);
  rr(c, 92, 280, 116, 88, 12, '#ffc8dd', OUT, 5);
  const drips = (x0, x1, y) => {
    c.beginPath(); c.moveTo(x0, y);
    const n = 6, step = (x1 - x0) / n;
    for (let i = 0; i < n; i++){ const x = x0 + step * i; c.quadraticCurveTo(x + step / 2, y + (i % 2 ? 26 : 16), x + step, y); }
    c.lineTo(x1, y - 6); c.lineTo(x0, y - 6); c.closePath(); c.fillStyle = '#fff'; c.fill();
  };
  drips(66, 234, 368); drips(96, 204, 288);
  circle(c, 150, 264, 17, '#d00000', OUT, 4);
  line(c, [[150, 248], [160, 226]], '#2d6a4f', 4);
  circle(c, 145, 258, 5, 'rgba(255,255,255,.7)');
  [[70, 230, 16], [235, 250, 12], [215, 180, 18], [95, 320, 9], [240, 320, 10]].forEach(([x, y, r]) => sparkle(c, x, y, r));
  // реальность
  ell(c, 450, 470, 125, 24, '#fff', '#333', 4);
  c.beginPath(); c.moveTo(352, 466);
  c.bezierCurveTo(350, 410, 410, 392, 448, 418);
  c.bezierCurveTo(482, 382, 552, 418, 548, 466); c.closePath();
  c.fillStyle = '#8d5b3d'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
  ell(c, 445, 432, 46, 12, 'rgba(255,175,204,.95)', null, 0, .15);
  ell(c, 500, 445, 18, 7, 'rgba(255,175,204,.95)', null, 0, -.2);
  c.save(); c.translate(472, 412); c.rotate(1.05);
  rr(c, -7, -46, 14, 46, 4, '#4cc9f0', OUT, 3); c.restore();
  [[380, 480], [520, 478], [410, 485], [560, 470]].forEach(([x, y]) => circle(c, x, y, 5, '#6f4518'));
  // муха
  c.setLineDash([4, 6]); c.beginPath(); c.arc(470, 330, 38, .3, 5.4); c.lineWidth = 2; c.strokeStyle = '#555'; c.stroke(); c.setLineDash([]);
  ell(c, 503, 318, 9, 6, 'rgba(200,220,255,.9)', '#555', 1.5, -.5);
  ell(c, 513, 322, 9, 6, 'rgba(200,220,255,.9)', '#555', 1.5, .5);
  circle(c, 506, 330, 6, '#222');
  line(c, [[300, 0], [300, h]], OUT, 6, 'butt');
}

function drawBrain(c, w, h){
  const inner = ['#3b3b55', '#4361ee', '#9d4edd', '#ffd60a'];
  for (let i = 0; i < 4; i++){
    const y0 = i * 150, cx = 450, cy = y0 + 75;
    c.fillStyle = '#fff'; c.fillRect(0, y0, 300, 150);
    const g = c.createRadialGradient(cx, cy, 5, cx, cy, 170);
    g.addColorStop(0, inner[i]); g.addColorStop(1, '#0b0b1a');
    c.fillStyle = g; c.fillRect(300, y0, 300, 150);
    if (i === 3){
      c.save(); c.beginPath(); c.rect(300, y0, 300, 150); c.clip();
      for (let k = 0; k < 18; k++){
        const a = k / 18 * TAU;
        line(c, [[cx + Math.cos(a) * 60, cy + Math.sin(a) * 45], [cx + Math.cos(a) * 200, cy + Math.sin(a) * 200]], 'rgba(255,240,150,.55)', 4);
      }
      c.restore();
    }
    const s = .62 + i * .14;
    c.save();
    c.shadowColor = i ? inner[i] : 'transparent'; c.shadowBlur = 8 + i * 16;
    ell(c, cx, cy, 72 * s, 52 * s, '#ffafcc', '#c9184a', 4);
    c.restore();
    line(c, [[cx, cy - 50 * s], [cx, cy + 50 * s]], '#c9184a', 3);
    [[-38, -18], [-30, 16], [24, -20], [34, 14], [-6, 30], [8, -34]].forEach(([dx, dy]) => {
      c.beginPath(); c.arc(cx + dx * s, cy + dy * s, 14 * s, .4, 2.8); c.lineWidth = 3; c.strokeStyle = '#e56b8f'; c.stroke();
    });
  }
  c.lineWidth = 5; c.strokeStyle = '#111';
  [150, 300, 450].forEach(y => line(c, [[0, y], [w, y]], '#111', 5, 'butt'));
  line(c, [[300, 0], [300, h]], '#111', 5, 'butt');
}

function drawDuck(c, w, h){
  c.fillStyle = '#1e1e2e'; c.fillRect(0, 0, w, h);
  const rnd = mulberry32(42), cols = ['#89b4fa', '#f38ba8', '#a6e3a1', '#f9e2af', '#cba6f7', '#6c7086'];
  for (let row = 0; row < 14; row++){
    const y = 26 + row * 31; let x = 30 + Math.floor(rnd() * 3) * 28;
    const segs = 1 + Math.floor(rnd() * 4);
    for (let s = 0; s < segs; s++){
      const sw = 30 + rnd() * 100; if (x + sw > 570) break;
      rr(c, x, y, sw, 12, 6, cols[Math.floor(rnd() * cols.length)]); x += sw + 12;
    }
  }
  c.fillStyle = '#8d6346'; c.fillRect(0, 470, w, 130);
  c.fillStyle = '#a47551'; c.fillRect(0, 462, w, 14);
  ell(c, 320, 482, 160, 16, 'rgba(0,0,0,.35)');
  poly(c, [[430, 385], [495, 325], [470, 420]], '#ffd60a', '#3d2c00');
  ell(c, 320, 410, 140, 78, '#ffd60a', '#3d2c00');
  ell(c, 350, 410, 62, 36, '#ffc300', '#3d2c00', 5, -.2);
  circle(c, 228, 300, 76, '#ffd60a', '#3d2c00', 6);
  ell(c, 150, 322, 44, 18, '#ff8800', '#3d2c00', 5);
  line(c, [[110, 324], [188, 324]], '#3d2c00', 3);
  circle(c, 212, 284, 14, '#111'); circle(c, 217, 279, 5, '#fff');
  ell(c, 244, 330, 17, 9, 'rgba(255,120,80,.5)');
  rr(c, 385, 150, 160, 74, 18, '#fff', '#3d2c00', 4);
  poly(c, [[410, 220], [395, 255], [440, 222]], '#fff');
  line(c, [[410, 224], [395, 255], [440, 224]], '#3d2c00', 4);
  c.font = '900 34px Rubik, sans-serif'; c.fillStyle = '#1e1e2e'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('кря?', 465, 188);
}

function drawChart(c, w, h){
  c.fillStyle = '#fdfdfd'; c.fillRect(0, 0, w, h);
  c.lineWidth = 1.5; c.strokeStyle = '#d6e6ff';
  for (let x = 0; x <= w; x += 30){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y <= h; y += 30){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  const pts = [[90, 140], [140, 150], [190, 182], [240, 226], [290, 276], [340, 330], [390, 382], [430, 440], [462, 250], [495, 462], [545, 482]];
  c.beginPath(); c.moveTo(pts[0][0], 500); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(545, 500); c.closePath();
  c.fillStyle = 'rgba(230,57,70,.13)'; c.fill();
  line(c, [[70, 110], [70, 500], [565, 500]], '#111', 6, 'square');
  poly(c, [[70, 95], [58, 118], [82, 118]], '#111');
  poly(c, [[580, 500], [557, 488], [557, 512]], '#111');
  line(c, pts, '#e63946', 8);
  poly(c, [[560, 488], [532, 466], [528, 494]], '#e63946');
  pts.forEach(([x, y]) => circle(c, x, y, 6, '#fff', '#e63946', 3));
  c.font = '700 24px Rubik, sans-serif'; c.fillStyle = '#333'; c.textAlign = 'center'; c.textBaseline = 'middle';
  [['СЕН', 115], ['ОКТ', 245], ['НОЯ', 380], ['ДЕК', 515]].forEach(([t, x]) => c.fillText(t, x, 530));
  c.font = '26px Pacifico, cursive'; c.fillStyle = '#3a86ff'; c.fillText('дедлайн!', 470, 196);
  line(c, [[468, 214], [464, 236]], '#3a86ff', 3);
  c.save(); c.translate(36, 300); c.rotate(-Math.PI / 2); c.font = '700 20px Rubik, sans-serif'; c.fillStyle = '#555'; c.fillText('мотивация, %', 0, 0); c.restore();
}

function drawPC(c, w, h){
  c.fillStyle = '#2a9d8f'; c.fillRect(0, 0, w, h);
  for (let y = 20; y < 500; y += 40) for (let x = (y / 40 % 2) * 20 + 10; x < w; x += 40) circle(c, x, y, 3, 'rgba(255,255,255,.18)');
  c.fillStyle = '#6d4c41'; c.fillRect(0, 500, w, 100);
  c.fillStyle = '#8d6e63'; c.fillRect(0, 494, w, 12);
  [[468, 102, 22], [496, 74, 28], [530, 44, 34]].forEach(([x, y, r]) => circle(c, x, y, r, 'rgba(230,230,230,.6)'));
  poly(c, [[262, 395], [338, 395], [362, 470], [238, 470]], '#d6c7b0', OUT, 5);
  rr(c, 195, 462, 210, 34, 12, '#e9dcc9', OUT, 5);
  rr(c, 115, 115, 370, 290, 24, '#e9dcc9', OUT, 6);
  rr(c, 145, 145, 310, 220, 10, '#0b3d2e', OUT, 4);
  c.font = '22px "PT Mono", monospace'; c.fillStyle = '#7CFC00'; c.textAlign = 'left'; c.textBaseline = 'top';
  ['C:\\> lab1.exe', 'Компиляция... OK', 'Тесты: 1/1 ✔', '_'].forEach((t, i) => c.fillText(t, 165, 165 + i * 32));
  circle(c, 445, 388, 6, '#2ec4b6', OUT, 2);
  const tape = (x, y, tw, th, r) => {
    c.save(); c.translate(x, y); c.rotate(r);
    c.fillStyle = 'rgba(158,158,158,.95)'; c.fillRect(-tw / 2, -th / 2, tw, th);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-tw / 2, -th / 2 + 4, tw, 5);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.strokeRect(-tw / 2, -th / 2, tw, th);
    c.restore();
  };
  tape(150, 150, 150, 34, -.75); tape(150, 150, 150, 34, .75);
  tape(455, 380, 120, 30, .7);
  tape(300, 432, 130, 26, .35); tape(300, 432, 130, 26, -.35);
  c.save(); c.translate(395, 318); c.rotate(.12);
  rr(c, -42, -30, 84, 60, 4, '#ffd23f', OUT, 2);
  c.font = '900 13px Rubik, sans-serif'; c.fillStyle = '#c1121f'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('НЕ', 0, -10); c.fillText('ТРОГАТЬ!', 0, 8); c.restore();
  const spark = (x, y, s) => {
    line(c, [[x, y], [x + 14 * s, y + 10 * s], [x + 4 * s, y + 20 * s], [x + 20 * s, y + 34 * s]], '#ffd60a', 5);
    sparkle(c, x - 4, y - 4, 12 * s, '#fff3b0');
  };
  spark(70, 190, 1.2); spark(505, 230, 1); spark(80, 330, .9); spark(510, 330, 1.1);
}

const TEMPLATES = [
  {id:'cat', name:'Кот-аналитик', tag:'учёба', w:600, h:600, draw:drawCat,
   layers:() => [T('Когда препод говорит', .5, .085), T('«это было на лекции»', .5, .915)]},
  {id:'buttons', name:'Два выбора', tag:'жизнь', w:600, h:600, draw:drawButtons,
   layers:() => [T('Спать', .308, .262, {size:30, maxW:.26}), T('Доделать лабу', .692, .262, {size:26, maxW:.26}), T('Я в 3 ночи', .5, .93)]},
  {id:'expect', name:'Ожидание / реальность', tag:'жизнь', w:600, h:600, draw:drawExpect,
   layers:() => [T('Ожидание', .25, .085, {size:36, maxW:.46}), T('Реальность', .75, .085, {size:36, maxW:.46}), T('Мой первый торт', .5, .925)]},
  {id:'brain', name:'Мозг растёт', tag:'код', w:600, h:600, draw:drawBrain,
   layers:() => [
     T('console.log("тут")', .25, .125, {font:'mono', size:26, maxW:.44, color:'#111', stroke:0, upper:false}),
     T('console.log("тут 2")', .25, .375, {font:'mono', size:26, maxW:.44, color:'#111', stroke:0, upper:false}),
     T('отладчик и брейкпоинты', .25, .625, {font:'mono', size:26, maxW:.44, color:'#111', stroke:0, upper:false}),
     T('объяснить баг уточке', .25, .875, {font:'mono', size:26, maxW:.44, color:'#111', stroke:0, upper:false})]},
  {id:'duck', name:'Утка-отладчик', tag:'код', w:600, h:600, draw:drawDuck,
   layers:() => [T('Объяснил баг утке', .5, .085), T('Нашёл его на полуслове', .5, .925, {size:40})]},
  {id:'chart', name:'График мотивации', tag:'учёба', w:600, h:600, draw:drawChart,
   layers:() => [T('Мотивация за семестр', .5, .085, {color:'#111', strokeColor:'#ffd23f', stroke:.14, size:42}),
                 T('зато стабильно', .5, .945, {font:'pacifico', upper:false, color:'#e63946', stroke:0, size:32})]},
  {id:'pc', name:'Не трогай — работает', tag:'код', w:600, h:600, draw:drawPC,
   layers:() => [T('Оно работает', .5, .08), T('Никто не знает почему', .5, .93, {size:40})]},
];

const CAPTIONS = [
  ['Написал код с первого раза', 'и он сразу заработал'],
  ['Понедельник', 'опять'],
  ['Запустил проект', 'работает только у меня'],
  ['До сдачи лабы 5 минут', 'а я ещё не начинал'],
  ['git push --force', 'что может пойти не так'],
  ['Сказал «последняя серия»', 'в 4 утра'],
  ['CSS', 'центрирую div третий час'],
  ['Прочитал документацию', 'стало только хуже'],
  ['Задача на 5 минут', 'второй день'],
  ['Удалил одну строчку', 'сломалось всё'],
  ['Сессия', 'уже близко'],
  ['Работает — не трогай', 'трогаю'],
];
const STICKERS = ['😂', '🔥', '💀', '👀', '🗿', '🤡', '😎', '💯', '🙃', '🥲', '🧠', '🦆', '☕', '💻', '⚡', '✨', '🤔', '👍'];

/* ================= Отрисовка слоёв ================= */
function fontOf(L){
  if (L.type === 'sticker') return `${L.size}px ${EMOJI_FONT}`;
  const f = FONTS[L.font] || FONTS.oswald;
  return `${f.w} ${L.size}px ${f.css}`;
}
function layoutLayer(c, L, W){
  c.font = fontOf(L);
  const raw = L.type === 'text' && L.upper ? L.text.toUpperCase() : L.text;
  const maxW = L.maxW * W, lines = [];
  for (const para of raw.split('\n')){
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length){ lines.push(''); continue; }
    let cur = words[0];
    for (let i = 1; i < words.length; i++){
      const t = cur + ' ' + words[i];
      if (c.measureText(t).width <= maxW) cur = t; else { lines.push(cur); cur = words[i]; }
    }
    lines.push(cur);
  }
  const lineH = L.size * (L.type === 'sticker' ? 1.05 : 1.12);
  let bw = 0; for (const l of lines) bw = Math.max(bw, c.measureText(l).width);
  bw = Math.max(bw, L.size * .5);
  const bh = Math.max(1, lines.length) * lineH;
  const bx = L.align === 'left' ? 0 : L.align === 'right' ? -bw : -bw / 2;
  return {lines, lineH, bw, bh, bx};
}
function drawLayer(c, L, W, H){
  const m = layoutLayer(c, L, W);
  c.save(); c.translate(L.x * W, L.y * H); c.rotate(L.rot * Math.PI / 180);
  c.textAlign = L.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.miterLimit = 2;
  m.lines.forEach((ln, i) => {
    const y = -m.bh / 2 + m.lineH * (i + .5);
    if (L.type === 'text' && L.stroke > 0){ c.lineWidth = L.size * L.stroke; c.strokeStyle = L.strokeColor; c.strokeText(ln, 0, y); }
    c.fillStyle = L.type === 'text' ? L.color : '#000';
    c.fillText(ln, 0, y);
  });
  c.restore();
}

/* ================= Фильтры (попиксельно, работают во всех браузерах) ================= */
const DEFAULT_FILTERS = {bright:100, contrast:100, sat:100, gray:false, invert:false, fry:false};
function applyFilters(src, f){
  const out = mk(src.width, src.height), x = out.getContext('2d');
  x.drawImage(src, 0, 0);
  const isDefault = Object.keys(DEFAULT_FILTERS).every(k => f[k] === DEFAULT_FILTERS[k]);
  if (isDefault) return out;
  const img = x.getImageData(0, 0, out.width, out.height), p = img.data;
  let br = f.bright / 100, ct = f.contrast / 100, st = f.gray ? 0 : f.sat / 100;
  if (f.fry){ ct *= 1.8; st = f.gray ? 0 : st * 2.6; br *= 1.08; }
  const rnd = mulberry32(7);
  for (let i = 0; i < p.length; i += 4){
    let r = p[i] * br, g = p[i + 1] * br, b = p[i + 2] * br;
    r = (r - 128) * ct + 128; g = (g - 128) * ct + 128; b = (b - 128) * ct + 128;
    const l = .299 * r + .587 * g + .114 * b;
    r = l + (r - l) * st; g = l + (g - l) * st; b = l + (b - l) * st;
    if (f.fry){ const n = (rnd() - .5) * 60; r += n + 30; g += n + 4; b += n - 25; }
    if (f.invert){ r = 255 - r; g = 255 - g; b = 255 - b; }
    p[i] = r; p[i + 1] = g; p[i + 2] = b;
  }
  x.putImageData(img, 0, 0);
  if (f.fry){
    const small = mk(Math.round(out.width / 2.6), Math.round(out.height / 2.6));
    small.getContext('2d').drawImage(out, 0, 0, small.width, small.height);
    x.imageSmoothingEnabled = false; x.globalAlpha = .55; x.drawImage(small, 0, 0, out.width, out.height); x.globalAlpha = 1;
  }
  return out;
}

/* ================= Состояние редактора ================= */
const canvas = $('#memeCanvas'), ctx = canvas.getContext('2d');
const state = {tpl:null, W:600, H:600, base:null, filtered:null, layers:[], sel:null, filters:{...DEFAULT_FILTERS}};
const selected = () => state.layers.find(l => l.id === state.sel) || null;

function renderBase(){
  const {tpl, W, H} = state;
  const b = mk(W, H), c = b.getContext('2d');
  if (tpl.image){
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.drawImage(tpl.image, 0, 0, W, H);
  } else tpl.draw(c, W, H);
  state.base = b;
  state.filtered = applyFilters(b, state.filters);
}
function compose(c, withUI){
  const {W, H} = state;
  c.clearRect(0, 0, W, H);
  c.drawImage(state.filtered, 0, 0);
  state.layers.forEach(L => drawLayer(c, L, W, H));
  const L = selected();
  if (withUI && L) drawSelection(c, L);
}
function uiScale(){ const r = canvas.getBoundingClientRect(); return r.width ? state.W / r.width : 1; }
function drawSelection(c, L){
  const {W, H} = state, m = layoutLayer(c, L, W), s = uiScale(), p = 8 * s, hs = 18 * s;
  c.save(); c.translate(L.x * W, L.y * H); c.rotate(L.rot * Math.PI / 180);
  c.setLineDash([8 * s, 6 * s]); c.lineWidth = 2.5 * s; c.strokeStyle = '#ff4f8b';
  c.strokeRect(m.bx - p, -m.bh / 2 - p, m.bw + 2 * p, m.bh + 2 * p);
  c.setLineDash([]);
  const hx = m.bx + m.bw + p, hy = m.bh / 2 + p;
  c.fillStyle = '#ff4f8b'; c.strokeStyle = '#fff'; c.lineWidth = 3 * s;
  c.fillRect(hx - hs / 2, hy - hs / 2, hs, hs); c.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
  c.restore();
}
let rafPending = false;
function draw(){
  if (rafPending) return; rafPending = true;
  requestAnimationFrame(() => { rafPending = false; compose(ctx, true); });
}

function loadTemplate(tpl, {scroll = true} = {}){
  state.tpl = tpl;
  state.W = tpl.w; state.H = tpl.h;
  canvas.width = tpl.w; canvas.height = tpl.h;
  state.layers = tpl.layers();
  state.sel = null;
  state.filters = {...DEFAULT_FILTERS};
  syncFilterUI();
  renderBase();
  $('#memeName').textContent = tpl.name;
  $('#memeTag').textContent = tpl.tag;
  refreshLayers(); refreshPanel(); draw();
  if (scroll) document.getElementById('editor').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}

/* ================= Попадание по слоям ================= */
function toLocal(L, px, py){
  const dx = px - L.x * state.W, dy = py - L.y * state.H, a = -L.rot * Math.PI / 180;
  return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
}
function hitLayer(px, py){
  const p = 8 * uiScale();
  for (let i = state.layers.length - 1; i >= 0; i--){
    const L = state.layers[i], m = layoutLayer(ctx, L, state.W), [lx, ly] = toLocal(L, px, py);
    if (lx >= m.bx - p && lx <= m.bx + m.bw + p && Math.abs(ly) <= m.bh / 2 + p) return L;
  }
  return null;
}
function hitHandle(L, px, py){
  const s = uiScale(), p = 8 * s, m = layoutLayer(ctx, L, state.W), [lx, ly] = toLocal(L, px, py);
  return Math.abs(lx - (m.bx + m.bw + p)) < 20 * s && Math.abs(ly - (m.bh / 2 + p)) < 20 * s;
}
function pointFromEvent(e){
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * state.W / r.width, (e.clientY - r.top) * state.H / r.height];
}

let drag = null;
canvas.addEventListener('pointerdown', e => {
  const [px, py] = pointFromEvent(e), cur = selected();
  if (cur && hitHandle(cur, px, py)){
    drag = {mode:'resize', L:cur, start:Math.hypot(px - cur.x * state.W, py - cur.y * state.H) || 1, size:cur.size};
  } else {
    const L = hitLayer(px, py);
    if (L){
      select(L.id);
      drag = {mode:'move', L, ox:L.x * state.W - px, oy:L.y * state.H - py};
    } else { select(null); drag = null; }
  }
  if (drag) canvas.setPointerCapture(e.pointerId);
  e.preventDefault();
});
canvas.addEventListener('pointermove', e => {
  const [px, py] = pointFromEvent(e);
  if (!drag){
    const cur = selected();
    canvas.style.cursor = cur && hitHandle(cur, px, py) ? 'nwse-resize' : hitLayer(px, py) ? 'move' : 'default';
    return;
  }
  const L = drag.L;
  if (drag.mode === 'move'){
    L.x = Math.min(1, Math.max(0, (px + drag.ox) / state.W));
    L.y = Math.min(1, Math.max(0, (py + drag.oy) / state.H));
  } else {
    const d = Math.hypot(px - L.x * state.W, py - L.y * state.H);
    L.size = Math.round(Math.min(400, Math.max(8, drag.size * d / drag.start)));
    syncSizeUI(L);
  }
  draw();
});
const endDrag = () => { drag = null; };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('dblclick', e => {
  const [px, py] = pointFromEvent(e);
  if (hitLayer(px, py)) { $('#layerText').focus(); $('#layerText').select(); return; }
  addLayer(T('Новая надпись', px / state.W, py / state.H));
  $('#layerText').focus(); $('#layerText').select();
});
canvas.addEventListener('wheel', e => {
  const [px, py] = pointFromEvent(e), L = hitLayer(px, py);
  if (!L) return;
  e.preventDefault();
  select(L.id);
  L.size = Math.round(Math.min(400, Math.max(8, L.size * (e.deltaY < 0 ? 1.07 : 1 / 1.07))));
  syncSizeUI(L); draw();
}, {passive:false});
window.addEventListener('resize', draw);

document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || $('#modal').classList.contains('open')) return;
  const L = selected(); if (!L) return;
  const step = e.shiftKey ? .05 : .01;
  const moves = {ArrowLeft:[-step, 0], ArrowRight:[step, 0], ArrowUp:[0, -step], ArrowDown:[0, step]};
  if (moves[e.key]){
    const r = canvas.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    e.preventDefault();
    L.x = Math.min(1, Math.max(0, L.x + moves[e.key][0])); L.y = Math.min(1, Math.max(0, L.y + moves[e.key][1])); draw();
  } else if (e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); removeLayer(L.id); }
  else if (e.key === 'Escape'){ select(null); }
});

/* ================= Слои: операции ================= */
function select(id){ state.sel = id; refreshLayers(); refreshPanel(); draw(); }
function addLayer(L){ state.layers.push(L); select(L.id); }
function removeLayer(id){ state.layers = state.layers.filter(l => l.id !== id); select(null); }

function refreshLayers(){
  const box = $('#layers'); box.innerHTML = '';
  if (!state.layers.length){ box.innerHTML = '<p class="empty-note">Слоёв нет — добавьте надпись или стикер.</p>'; return; }
  state.layers.forEach(L => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'layer-chip' + (L.id === state.sel ? ' active' : '');
    b.textContent = (L.type === 'sticker' ? '' : 'Аа · ') + (L.text.trim() || '(пусто)');
    b.addEventListener('click', () => select(L.id));
    box.appendChild(b);
  });
}

/* ================= Панель свойств ================= */
const ui = {
  fields:$('#layerFields'), noSel:$('#noSel'), text:$('#layerText'), font:$('#layerFont'), size:$('#layerSize'), rot:$('#layerRot'),
  color:$('#layerColor'), stroke:$('#layerStroke'), strokeW:$('#layerStrokeW'), upper:$('#layerUpper'), align:$('#layerAlign'),
};
Object.entries(FONTS).forEach(([k, f]) => { const o = document.createElement('option'); o.value = k; o.textContent = f.label; ui.font.appendChild(o); });

function syncSizeUI(L){ ui.size.value = Math.min(220, L.size); $('#oSize').textContent = L.size + 'px'; }
function refreshPanel(){
  const L = selected();
  ui.fields.disabled = !L; ui.noSel.hidden = !!L;
  if (!L) return;
  const isText = L.type === 'text';
  $('#fColors').hidden = !isText; $('#fFontRow').hidden = !isText;
  $('#fText').querySelector('label').textContent = isText ? 'Текст' : 'Стикер (можно вписать любой эмодзи)';
  ui.text.value = L.text;
  syncSizeUI(L);
  ui.rot.value = L.rot; $('#oRot').textContent = L.rot + '°';
  if (isText){
    ui.font.value = L.font; ui.color.value = L.color; ui.stroke.value = L.strokeColor;
    ui.strokeW.value = Math.round(L.stroke * 100); $('#oStroke').textContent = Math.round(L.stroke * 100);
    ui.upper.checked = L.upper;
    ui.align.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === L.align));
  }
}
const bind = (el, ev, fn) => el.addEventListener(ev, () => { const L = selected(); if (L){ fn(L); draw(); } });
bind(ui.text, 'input', L => { L.text = ui.text.value; refreshLayers(); });
bind(ui.font, 'change', L => { L.font = ui.font.value; });
bind(ui.size, 'input', L => { L.size = +ui.size.value; $('#oSize').textContent = L.size + 'px'; });
bind(ui.rot, 'input', L => { L.rot = +ui.rot.value; $('#oRot').textContent = L.rot + '°'; });
bind(ui.color, 'input', L => { L.color = ui.color.value; });
bind(ui.stroke, 'input', L => { L.stroke && L.stroke > 0 || (L.stroke = .12, ui.strokeW.value = 12); L.strokeColor = ui.stroke.value; });
bind(ui.strokeW, 'input', L => { L.stroke = ui.strokeW.value / 100; $('#oStroke').textContent = ui.strokeW.value; });
bind(ui.upper, 'change', L => { L.upper = ui.upper.checked; });
ui.align.addEventListener('click', e => {
  const b = e.target.closest('button'), L = selected(); if (!b || !L) return;
  L.align = b.dataset.a; refreshPanel(); draw();
});
$('#btnDel').addEventListener('click', () => { const L = selected(); if (L) removeLayer(L.id); });
$('#btnDup').addEventListener('click', () => {
  const L = selected(); if (!L) return;
  addLayer({...L, id:++uid, x:Math.min(1, L.x + .04), y:Math.min(1, L.y + .04)});
});
$('#btnFront').addEventListener('click', () => {
  const L = selected(); if (!L) return;
  state.layers = state.layers.filter(l => l !== L).concat(L); refreshLayers(); draw();
});

/* стикеры */
STICKERS.forEach(s => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.title = 'Добавить ' + s;
  b.addEventListener('click', () => addLayer(S(s, .3 + Math.random() * .4, .3 + Math.random() * .4, {rot:Math.round((Math.random() - .5) * 30)})));
  $('#stickers').appendChild(b);
});

/* фильтры */
const fIds = {bright:'#fBright', contrast:'#fContrast', sat:'#fSat'};
function syncFilterUI(){
  Object.entries(fIds).forEach(([k, s]) => { $(s).value = state.filters[k]; });
  $('#fGray').checked = state.filters.gray; $('#fInvert').checked = state.filters.invert; $('#fFry').checked = state.filters.fry;
  $('#oBright').textContent = state.filters.bright + '%'; $('#oContrast').textContent = state.filters.contrast + '%'; $('#oSat').textContent = state.filters.sat + '%';
}
let filterTimer = null;
function onFilter(){
  Object.entries(fIds).forEach(([k, s]) => { state.filters[k] = +$(s).value; });
  state.filters.gray = $('#fGray').checked; state.filters.invert = $('#fInvert').checked; state.filters.fry = $('#fFry').checked;
  syncFilterUI();
  clearTimeout(filterTimer);
  filterTimer = setTimeout(() => { state.filtered = applyFilters(state.base, state.filters); draw(); }, 16);
}
['#fBright', '#fContrast', '#fSat'].forEach(s => $(s).addEventListener('input', onFilter));
['#fGray', '#fInvert', '#fFry'].forEach(s => $(s).addEventListener('change', onFilter));

/* кнопки тулбара */
$('#btnAddText').addEventListener('click', () => { addLayer(T('Новая надпись', .5, .5)); ui.text.focus(); ui.text.select(); });
$('#btnRandomCaption').addEventListener('click', () => {
  const texts = state.layers.filter(l => l.type === 'text');
  const [a, b] = CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)];
  if (!texts.length){ addLayer(T(a, .5, .085)); addLayer(T(b, .5, .92)); return; }
  texts[0].text = a;
  if (texts.length > 1) texts[texts.length - 1].text = b;
  refreshLayers(); refreshPanel(); draw();
});
$('#btnReset').addEventListener('click', () => { loadTemplate(state.tpl, {scroll:false}); toast('Мем сброшен к исходному виду'); });
$('#btnRandomMeme').addEventListener('click', () => {
  const others = TEMPLATES.filter(t => t !== state.tpl);
  loadTemplate(others[Math.floor(Math.random() * others.length)], {scroll:false});
  $('#btnRandomCaption').click();
});

/* ================= Своё фото ================= */
function loadFile(file){
  if (!file || !file.type.startsWith('image/')){ toast('Это не картинка 🤔'); return; }
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
    const w = Math.max(200, Math.round(img.width * k)), h = Math.max(200, Math.round(img.height * k));
    const scaled = mk(w, h); scaled.getContext('2d').drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    const size = Math.round(Math.min(w, h) / 9);
    loadTemplate({id:'custom', name:'Своё фото', tag:'моё', w, h, image:scaled,
      layers:() => [T('Верхний текст', .5, .09, {size}), T('Нижний текст', .5, .91, {size})]});
    toast('Фото загружено — теперь подпишите его');
  };
  img.onerror = () => toast('Не получилось открыть картинку');
  img.src = url;
}
$('#fileInput').addEventListener('change', e => { loadFile(e.target.files[0]); e.target.value = ''; });
const box = $('#canvasBox');
['dragenter', 'dragover'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.add('drag'); }));
['dragleave', 'drop'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.remove('drag'); }));
box.addEventListener('drop', e => loadFile(e.dataTransfer.files[0]));
document.addEventListener('paste', e => {
  const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
  if (item) loadFile(item.getAsFile());
});

/* ================= Экспорт ================= */
function exportCanvas(){ const c = mk(state.W, state.H); compose(c.getContext('2d'), false); return c; }
function fileName(){ return 'mem-' + (state.tpl?.id || 'custom') + '.png'; }
function openModal(src, {title = 'Ваш мем', download = true} = {}){
  $('#modalTitle').textContent = title;
  $('#modalImg').src = src;
  const a = $('#modalDownload'); a.href = src; a.download = fileName();
  $('#modalActions').hidden = !download; $('#modalHint').hidden = !download;
  $('#modal').classList.add('open'); $('#modalClose').focus();
}
$('#modalClose').addEventListener('click', () => $('#modal').classList.remove('open'));
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') $('#modal').classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.remove('open'); });

$('#btnExport').addEventListener('click', () => {
  const url = exportCanvas().toDataURL('image/png');
  try { const a = document.createElement('a'); a.href = url; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); } catch(e){}
  openModal(url);
});
$('#btnCopy').addEventListener('click', () => {
  exportCanvas().toBlob(async blob => {
    try {
      await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]);
      toast('Мем скопирован — вставляйте в чат (Ctrl+V)');
    } catch(e){ toast('Браузер не дал скопировать картинку — используйте «Скачать»'); }
  }, 'image/png');
});

/* ================= Коллекция ================= */
const COL_KEY = 'memoteka-collection', LIKE_KEY = 'memoteka-likes';
function renderCollection(){
  const items = store.get(COL_KEY, []), grid = $('#collectionGrid');
  grid.innerHTML = '';
  if (!items.length){
    grid.innerHTML = '<div class="collection-empty" style="grid-column:1/-1">Пока пусто. Сделайте мем в редакторе и нажмите «★ В коллекцию».</div>';
    return;
  }
  items.forEach(it => {
    const d = document.createElement('div'); d.className = 'saved';
    const img = document.createElement('img'); img.src = it.data; img.alt = it.name; img.loading = 'lazy';
    img.addEventListener('click', () => openModal(it.data, {title:it.name, download:true}));
    const del = document.createElement('button'); del.className = 'del'; del.textContent = '✕'; del.title = 'Удалить из коллекции';
    del.addEventListener('click', () => { store.set(COL_KEY, store.get(COL_KEY, []).filter(x => x.id !== it.id)); renderCollection(); });
    d.append(img, del); grid.appendChild(d);
  });
}
$('#btnSave').addEventListener('click', () => {
  const full = exportCanvas(), k = Math.min(1, 520 / Math.max(full.width, full.height));
  const sm = mk(Math.round(full.width * k), Math.round(full.height * k));
  sm.getContext('2d').drawImage(full, 0, 0, sm.width, sm.height);
  const items = store.get(COL_KEY, []);
  items.unshift({id:Date.now(), name:state.tpl.name, data:sm.toDataURL('image/jpeg', .85)});
  if (store.set(COL_KEY, items.slice(0, 16))){ renderCollection(); toast('Сохранено в коллекцию ★'); }
  else toast('Не удалось сохранить — хранилище браузера недоступно или переполнено');
});

/* ================= Галерея ================= */
let currentFilter = 'all';
function thumbFor(t){
  const c = mk(t.w, t.h), x = c.getContext('2d');
  t.draw(x, t.w, t.h); t.layers().forEach(L => drawLayer(x, L, t.w, t.h));
  const s = mk(360, 360); s.getContext('2d').drawImage(c, 0, 0, 360, 360);
  return s.toDataURL('image/jpeg', .88);
}
function renderGallery(){
  const likes = store.get(LIKE_KEY, {}), grid = $('#grid');
  grid.innerHTML = '';
  TEMPLATES.filter(t => currentFilter === 'all' || (currentFilter === 'liked' ? likes[t.id] : t.tag === currentFilter)).forEach(t => {
    const card = document.createElement('article'); card.className = 'card';
    card.innerHTML = `
      <img class="thumb" alt="Мем «${t.name}»" src="${t.thumb}">
      <div class="card-body">
        <div class="card-title"><h3>${t.name}</h3><span class="tag">${t.tag}</span></div>
        <div class="card-actions">
          <button class="btn sm yellow" data-edit>✏️ Изменить</button>
          <button class="btn sm like" data-like aria-pressed="${!!likes[t.id]}">${likes[t.id] ? '♥ Нравится' : '♡ Лайк'}</button>
        </div>
      </div>`;
    card.querySelector('.thumb').addEventListener('click', () => loadTemplate(t));
    card.querySelector('[data-edit]').addEventListener('click', () => loadTemplate(t));
    card.querySelector('[data-like]').addEventListener('click', () => {
      const l = store.get(LIKE_KEY, {}); l[t.id] = !l[t.id]; store.set(LIKE_KEY, l); renderGallery();
    });
    grid.appendChild(card);
  });
  if (currentFilter === 'liked' && !grid.children.length){
    grid.innerHTML = '<div class="collection-empty" style="grid-column:1/-1">Вы ещё ничего не лайкнули ♡</div>';
    return;
  }
  const up = document.createElement('label'); up.className = 'card upload'; up.htmlFor = 'fileInput';
  up.innerHTML = '<div class="big">📷</div><h3>Свой мем</h3><p>Загрузите любую картинку и подпишите её</p><span class="btn yellow" style="color:var(--ink)">Выбрать фото</span>';
  up.addEventListener('click', () => document.getElementById('editor').scrollIntoView());
  grid.appendChild(up);
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  currentFilter = b.dataset.tag;
  $('#filters').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
  renderGallery();
});

/* ================= Тост и бегущая строка ================= */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
const tick = CAPTIONS.map(([a, b]) => `<span>${a} — ${b}</span>`).join('');
$('#ticker').innerHTML = tick + tick;

/* ================= Старт: ждём шрифты, потом рисуем ================= */
async function start(){
  const loads = Object.values(FONTS).map(f => document.fonts.load(`${f.w} 40px ${f.css}`, 'АаZz')).concat(document.fonts.load('500 20px Rubik', 'Аа'));
  await Promise.race([Promise.all(loads).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  TEMPLATES.forEach(t => { t.thumb = thumbFor(t); });
  renderGallery(); renderCollection();
  loadTemplate(TEMPLATES[0], {scroll:false});
}
start();
})();
