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
  serif:    {label:'PT Serif',            css:'"PT Serif", "Times New Roman", serif', w:400},
};
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/* ================= Слои ================= */
let uid = 0;
const T = (text, x, y, o = {}) => Object.assign({
  id:++uid, type:'text', text, x, y, size:44, font:'oswald', color:'#ffffff',
  strokeColor:'#000000', stroke:.16, upper:true, align:'center', rot:0, maxW:.92
}, o);
const S = (emoji, x, y, o = {}) => Object.assign({id:++uid, type:'sticker', text:emoji, x, y, size:90, rot:0, maxW:1, align:'center'}, o);

/* ================= Утилиты ================= */
function mulberry32(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ================= Шаблоны (картинки из img/memes, встроены в js/memes.js) =================
   s — размер шрифта в долях ширины картинки, x/y — центр надписи в долях ширины/высоты */
const DARK = {color:'#111111', stroke:0, upper:false, font:'rubik'};
const TEMPLATES = [
  {id:'fresco', name:'Жак Фреско', tag:'жизнь',
   layers:() => [T('Если долго не спать, то захочется спать', .29, .42, {...DARK, font:'serif', s:.048, maxW:.5})]},
  {id:'drake', name:'Дрейк', tag:'код',
   layers:() => [T('Читать документацию', .75, .25, {...DARK, s:.06, maxW:.44}), T('Спросить у нейросети', .75, .75, {...DARK, s:.06, maxW:.44})]},
  {id:'buttons', name:'Две кнопки', tag:'учёба',
   layers:() => [T('Спать', .3, .14, {...DARK, s:.05, maxW:.28, rot:-14}), T('Доделать лабу', .63, .11, {...DARK, s:.045, maxW:.24, rot:-14}), T('Я в 3 ночи', .5, .92, {s:.075})]},
  {id:'boyfriend', name:'Отвлечённый парень', tag:'код',
   layers:() => [T('Новый фреймворк', .3, .78, {s:.045, maxW:.3}), T('Я', .56, .12, {s:.05, maxW:.2}), T('Проект, который надо доделать', .84, .2, {s:.04, maxW:.28})]},
  {id:'brain', name:'Растущий мозг', tag:'код',
   layers:() => [
     T('console.log("тут")', .25, .125, {...DARK, font:'mono', s:.055, maxW:.46}),
     T('console.log("тут 2")', .25, .375, {...DARK, font:'mono', s:.055, maxW:.46}),
     T('отладчик и брейкпоинты', .25, .625, {...DARK, font:'mono', s:.055, maxW:.46}),
     T('объяснить баг уточке', .25, .87, {...DARK, font:'mono', s:.055, maxW:.46})]},
  {id:'yelling', name:'Кричащая женщина и кот', tag:'жизнь',
   layers:() => [T('Мама: почему ты опять не спишь?!', .25, .11, {...DARK, s:.045, maxW:.46}), T('Я в 3 ночи с ноутбуком', .75, .11, {...DARK, s:.045, maxW:.46})]},
  {id:'changemind', name:'Переубеди меня', tag:'код',
   layers:() => [T('Табы лучше пробелов', .65, .74, {...DARK, s:.05, maxW:.4})]},
  {id:'fine', name:'Всё нормально', tag:'учёба',
   layers:() => [T('Дедлайн через час', .5, .12, {s:.065}), T('Всё нормально', .5, .88, {s:.065})]},
  {id:'rollsafe', name:'Думай', tag:'учёба',
   layers:() => [T('Нельзя завалить экзамен', .5, .1, {s:.06}), T('если на него не прийти', .5, .9, {s:.06})]},
  {id:'harold', name:'Скрытая боль', tag:'код',
   layers:() => [T('Когда код работает', .5, .08, {s:.075}), T('и ты не знаешь почему', .5, .92, {s:.07})]},
  {id:'simply', name:'Нельзя просто так', tag:'код',
   layers:() => [T('Нельзя просто так взять', .5, .1, {s:.065}), T('и отцентрировать div', .5, .9, {s:.065})]},
  {id:'disaster', name:'Девочка и пожар', tag:'код',
   layers:() => [T('Удалил одну строчку', .5, .1, {s:.07}), T('сломалось всё', .5, .9, {s:.07})]},
  {id:'monkey', name:'Обезьянка', tag:'учёба',
   layers:() => [T('Кто не сделал домашку?', .5, .09, {s:.065}), T('Я:', .5, .91, {s:.06})]},
];
/* надписи шаблона в пикселях конкретной картинки */
function templateLayers(tpl){
  return tpl.layers().map(L => L.s ? {...L, size:Math.round(L.s * tpl.w)} : L);
}
/* загружаем картинки: из js/memes.js (работает и при открытии файла с диска), иначе — из папки img/memes */
function loadImage(src){
  return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}
async function prepareTemplate(t){
  const data = window.MEME_IMAGES && window.MEME_IMAGES[t.id];
  const img = await loadImage(data || `img/memes/${t.id}.jpg`);
  const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
  t.w = Math.round(img.width * k); t.h = Math.round(img.height * k);
  t.image = mk(t.w, t.h); t.image.getContext('2d').drawImage(img, 0, 0, t.w, t.h);
}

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
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.drawImage(tpl.image, 0, 0, W, H);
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
  c.setLineDash([8 * s, 6 * s]); c.lineWidth = 2 * s; c.strokeStyle = '#ff4d1a';
  c.strokeRect(m.bx - p, -m.bh / 2 - p, m.bw + 2 * p, m.bh + 2 * p);
  c.setLineDash([]);
  const hx = m.bx + m.bw + p, hy = m.bh / 2 + p;
  c.fillStyle = '#ff4d1a'; c.strokeStyle = '#fff'; c.lineWidth = 3 * s;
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
  state.layers = templateLayers(tpl);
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
    grid.innerHTML = '<div class="collection-empty" style="grid-column:1/-1">Пока пусто. Сделайте мем в редакторе и нажмите «В коллекцию».</div>';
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
  if (store.set(COL_KEY, items.slice(0, 16))){ renderCollection(); toast('Сохранено в коллекцию'); }
  else toast('Не удалось сохранить — хранилище браузера недоступно или переполнено');
});

/* ================= Галерея ================= */
let currentFilter = 'all';
function thumbFor(t){
  const c = mk(t.w, t.h), x = c.getContext('2d');
  x.drawImage(t.image, 0, 0); templateLayers(t).forEach(L => drawLayer(x, L, t.w, t.h));
  const k = Math.min(1, 480 / Math.max(t.w, t.h)), s = mk(Math.round(t.w * k), Math.round(t.h * k));
  s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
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
          <button class="btn sm" data-edit>Изменить</button>
          <button class="btn sm like" data-like aria-pressed="${!!likes[t.id]}" aria-label="Нравится" title="Нравится">${likes[t.id] ? '♥' : '♡'}</button>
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
    grid.innerHTML = '<div class="collection-empty" style="grid-column:1/-1">Вы ещё ничего не отметили</div>';
    return;
  }
  const up = document.createElement('label'); up.className = 'card upload'; up.htmlFor = 'fileInput';
  up.innerHTML = '<div class="big">+</div><h3>Свой мем</h3><p>Загрузите картинку и подпишите её</p>';
  up.addEventListener('click', () => document.getElementById('editor').scrollIntoView());
  grid.appendChild(up);
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  currentFilter = b.dataset.tag;
  $('#filters').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
  renderGallery();
});

/* ================= Тост ================= */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ================= Старт: ждём шрифты и картинки, потом рисуем ================= */
async function start(){
  const loads = Object.values(FONTS).map(f => document.fonts.load(`${f.w} 40px ${f.css}`, 'АаZz')).concat(document.fonts.load('500 20px Rubik', 'Аа'));
  await Promise.race([Promise.all(loads).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  const ok = await Promise.all(TEMPLATES.map(t => prepareTemplate(t).then(() => true, () => false)));
  for (let i = TEMPLATES.length - 1; i >= 0; i--) if (!ok[i]) TEMPLATES.splice(i, 1);
  TEMPLATES.forEach(t => { t.thumb = thumbFor(t); });
  renderGallery(); renderCollection();
  loadTemplate(TEMPLATES[0], {scroll:false});
}
start();
})();
