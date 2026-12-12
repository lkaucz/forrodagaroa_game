const SPR = /*__SPRITES__*/;


// ---------------------------------------------------------------- textos (fr / pt)
const LANG = (new URLSearchParams(location.search).get('lang') || (navigator.language || '').slice(0, 2)) === 'pt' ? 'pt' : 'fr';
const T = {
  pt: {sub: 'segura o ritmo e desvia de tudo!', startK: 'ESPAÇO para jogar', startT: 'toque para jogar',
       ctrlK: '← → andar · ↑ pular · ↓ abaixar · E poder', ctrlT: '◀ ▶ andar · ▲ pular · ▼ abaixar · ★ poder',
       pw: {clari: 'Triângulo de fogo', leo: 'Teletransporte', pandeiro: 'Pandeiro turbo', sanfona: 'Tempo parado'},
       pwReadyK: 'E: poder!', pwReadyT: '★: poder!',
       over: 'FIM DO FORRÓ!', pts: 'pontos: ', rec: 'recorde', againK: 'ESPAÇO para jogar de novo',
       againT: 'toque para jogar de novo', backK: 'ESC trocar personagem', backT: '◀ trocar personagem', pause: 'PAUSA',
       mus: 'MÚSICO', vil: 'VILÃO', shadow: 'Sombra',
       menuK: '← → escolher · ↑ ↓ músico / vilão', menuT: '◀ ▶ escolher · ▼ músico / vilão',
       top: 'TOP 10', loading: 'carregando placar…', off: 'placar indisponível no momento', first: 'ninguém no placar ainda: seja o primeiro!',
       sent: 'pontuação enviada!', sendErr: 'erro ao enviar, tente de novo', name: 'seu nome', send: 'Enviar', typing: 'ENTER envia · ESC pula'},
  fr: {sub: 'garde le rythme et esquive tout !', startK: 'ESPACE pour jouer', startT: 'touchez pour jouer',
       ctrlK: '← → marcher · ↑ sauter · ↓ se baisser · E pouvoir', ctrlT: '◀ ▶ marcher · ▲ sauter · ▼ se baisser · ★ pouvoir',
       pw: {clari: 'Triangle de feu', leo: 'Téléportation', pandeiro: 'Pandeiro turbo', sanfona: 'Temps arrêté'},
       pwReadyK: 'E : pouvoir !', pwReadyT: '★ : pouvoir !',
       over: 'FIN DU FORRÓ !', pts: 'points : ', rec: 'record', againK: 'ESPACE pour rejouer',
       againT: 'touchez pour rejouer', backK: 'ÉCHAP changer de musicien', backT: '◀ changer de musicien', pause: 'PAUSE',
       mus: 'MUSICIEN', vil: 'MÉCHANT', shadow: 'Ombre',
       menuK: '← → choisir · ↑ ↓ musicien / méchant', menuT: '◀ ▶ choisir · ▼ musicien / méchant',
       top: 'TOP 10', loading: 'chargement du classement…', off: 'classement indisponible pour le moment', first: 'personne au classement : sois le premier !',
       sent: 'score envoyé !', sendErr: 'erreur d’envoi, réessaie', name: 'ton nom', send: 'Envoyer', typing: 'ENTRÉE envoie · ÉCHAP passe'},
}[LANG];
document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'fr';

// ---------------------------------------------------------------- setup
const W = 320, H = 180, GROUND = 156, R = 4;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (TOUCH) document.getElementById('pad').style.display = 'flex';

function fit() {
  cv.width = W * R; cv.height = H * R;
  const s = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = (W * s) + 'px'; cv.style.height = (H * s) + 'px';
  ctx.imageSmoothingEnabled = false;
  const f = document.getElementById('nick');
  if (f) { f.style.top = (41 * s) + 'px'; f.style.fontSize = (6 * s) + 'px'; }
}
addEventListener('resize', fit); fit();

function mk(rows, pal) {
  const h = rows.length, w = rows[0].length;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  for (let r = 0; r < h; r++) for (let i = 0; i < w; i++) {
    const ch = rows[r][i]; if (ch === '.') continue;
    x.fillStyle = pal[ch] || '#f0f'; x.fillRect(i, r, 1, 1);
  }
  return c;
}

const OUT = '#2b1e3f';
const IMG = {};
for (const k in SPR) IMG[k] = mk(SPR[k].rows, SPR[k].palette);
// Clari como jogadora: espelhada, olhando para a direita (como vilã continua olhando para a esquerda)
IMG.clariP = (() => {
  const c = document.createElement('canvas'); c.width = IMG.clari.width; c.height = IMG.clari.height;
  const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(IMG.clari, 0, 0);
  return c;
})();
const PK = k => k === 'clari' ? 'clariP' : k;

// zabumba seen from the side: round face, red rim, rope lugs, a mark so it visibly rolls
IMG.zab = (() => {
  const n = 14, c = 6.5, rows = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(r - c, i - c); let ch = '.';
      if (d <= 7) ch = 'O';
      if (d <= 6) ch = 'R';
      if (d <= 6 && d > 4.4) {
        const a = Math.atan2(r - c, i - c);
        if (Math.round(a / (Math.PI / 4)) % 2 === 0) ch = 'Y';
      }
      if (d <= 4.4) ch = 'W';
      if (d <= 3.6 && d > 2.6 && r < c) ch = 'w';
      row.push(ch);
    }
    rows.push(row);
  }
  rows[5][6] = 'n'; rows[5][7] = 'n'; rows[4][6] = 'n';
  return mk(rows.map(r => r.join('')),
    {O: OUT, R: '#c8323a', Y: '#e6c35e', W: '#f3e3c3', w: '#e2c99d', n: '#7a4418'});
})();
IMG.baq = mk([
  '.OOOOOOOOO.',
  'OVVVVVVVVvO',
  '.OOOOOOOOO.'], {O: OUT, V: '#eef1f7', v: '#9aa2b4'});
IMG.orb = mk([
  '..OOO..',
  '.OkKkO.',
  'OkKKKkO',
  'OKKEKKO',
  'OkKKKkO',
  '.OkKkO.',
  '..OOO..'], {O: OUT, K: '#3b2a5c', k: '#6b4fa0', E: '#ffcf2e'});
IMG.tri = mk([
  '.....O.....',
  '....OVO....',
  '...OVOVO...',
  '..OVO.OVO..',
  '.OVO...OVO.',
  'OVVVVVVVVVO',
  '.OOOOOOOOO.'], {O: OUT, V: '#dfe3ec'});
IMG.note = mk([
  '..OOO..',
  '..OYYO.',
  '..OYOYO',
  '..OYO.O',
  'OOOYO..',
  'OYYYO..',
  'OYYYO..',
  '.OOO...'], {O: OUT, Y: '#ffcf2e'});
IMG.heart = mk([
  '.OO.OO.',
  'OrrOrrO',
  'OrrrrrO',
  '.OrrrO.',
  '..OrO..',
  '...O...'], {O: OUT, r: '#e8455a'});
IMG.heart0 = mk([
  '.OO.OO.',
  'OrrOrrO',
  'OrrrrrO',
  '.OrrrO.',
  '..OrO..',
  '...O...'], {O: OUT, r: '#8d7a8f'});

// ---------------------------------------------------------------- sound (tiny bleeps)
let AC = null;
function beep(f, dur = .08, type = 'square', vol = .05, slide = 0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f;
    if (slide) o.frequency.linearRampToValueAtTime(f + slide, AC.currentTime + dur);
    g.gain.value = vol; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur);
  } catch (e) {}
}
const SFX = {
  ting: () => { beep(2200, .25, 'triangle', .03); beep(3300, .2, 'sine', .015); },
  jump: () => beep(380, .12, 'square', .03, 260),
  hit: () => beep(120, .25, 'sawtooth', .06, -60),
  note: () => { beep(880, .07, 'square', .03); setTimeout(() => beep(1320, .09, 'square', .03), 70); },
  dum: () => beep(70, .18, 'sine', .12, -20),
  whoosh: () => beep(260, .22, 'sawtooth', .025, -170),
  fire: () => { beep(160, .45, 'sawtooth', .07, -110); beep(90, .5, 'square', .04, -40); setTimeout(() => beep(2200, .3, 'triangle', .03), 60); },
  teleport: () => { beep(500, .18, 'sine', .05, 1300); setTimeout(() => beep(1800, .12, 'sine', .04, -900), 140); },
  turbo: () => { for (let i = 0; i < 10; i++) setTimeout(() => beep(1800 + (i % 2) * 500, .04, 'square', .02), i * 45); },
  freeze: () => { [262, 330, 392, 523].forEach((f, i) => setTimeout(() => beep(f, .55, 'triangle', .035), i * 70)); },
};

// ---------------------------------------------------------------- input
const keys = {left: false, right: false, jump: false, down: false};
const KEYMAP = {ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'down', KeyS: 'down'};
addEventListener('keydown', e => {
  if (document.activeElement === nomeEl) { if (e.code === 'Escape') nomeEl.blur(); return; }
  if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (state === 'menu') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') move(-1);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') move(1);
    if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) row = 1 - row;
    if (e.code === 'Enter' || e.code === 'Space') start();
  } else if (state === 'over' && overT > .6) {
    if (e.code === 'Enter' || e.code === 'Space') start();
    if (e.code === 'Escape') state = 'menu';
  } else if (state === 'play' && (e.code === 'KeyP' || e.code === 'Escape')) paused = !paused;
  if (state === 'play' && !paused && !e.repeat && ['KeyE', 'KeyX', 'ShiftLeft', 'ShiftRight'].includes(e.code)) usePower();
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
document.querySelectorAll('.btn').forEach(b => {
  const k = b.dataset.k;
  const on = e => { e.preventDefault(); keys[k] = true; b.classList.add('on');
    if (state === 'menu' && (k === 'left' || k === 'right')) move(k === 'left' ? -1 : 1);
    if (state === 'menu' && k === 'down') row = 1 - row;
    if (state === 'menu' && k === 'jump') start();
    if (state === 'over' && k === 'jump' && overT > .6) start();
    if (state === 'play' && !paused && k === 'power') usePower(); };
  const off = e => { e.preventDefault(); keys[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
  b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
});
cv.addEventListener('pointerdown', e => {
  const rc = cv.getBoundingClientRect();
  const x = (e.clientX - rc.left) / rc.width * W, y = (e.clientY - rc.top) / rc.height * H;
  if (state === 'menu') {
    CH.forEach((k, i) => {
      const cx = MENU_X[i];
      if (x > cx - 20 && x < cx + 20 && y > 64 && y < 134) { row = 0; if (sel === i) start(); else { sel = i; fixVillain(); } }
    });
    VIL.forEach((k, i) => {
      const cx = VIL_MX[i];
      if (x > cx - 20 && x < cx + 20 && y > 64 && y < 134 && k !== CH[sel]) { row = 1; if (vsel === i) start(); else vsel = i; }
    });
    if (y > 139 && y < 153 && x > 90 && x < 230) start();
  } else if (state === 'over' && overT > .6) {
    if (x < 110 && y > 150) state = 'menu'; else start();
  }
});

// ---------------------------------------------------------------- game state
const CH = ['leo', 'clari', 'pandeiro', 'sanfona'];
const VIL = ['clari', 'sombra'];
const MENU_X = [40, 88, 136, 184];
const VIL_MX = [242, 290];
const VIL_X = 288;
let state = 'menu', sel = 0, vsel = 0, row = 0, villain = 'clari', paused = false;
const nameOf = k => k === 'sombra' ? T.shadow : SPR[k].label.split(' · ')[0];
function fixVillain() { if (VIL[vsel] === CH[sel]) vsel = VIL.indexOf('sombra'); }
function move(d) {
  if (row === 0) { sel = (sel + CH.length + d) % CH.length; fixVillain(); }
  else { const n = (vsel + VIL.length + d) % VIL.length; if (VIL[n] !== CH[sel]) vsel = n; }
}
let P, obs, pops, t, bonus, lives, inv, shake, clariAnim, overT;
let pw = {cd: 0, active: 0}, immune = 0, freeze = 0, parts = [], banner = null, trail = [];
const timers = {};
let best = 0;
try { best = +localStorage.getItem('fdg_best') || 0; } catch (e) {}

function start() {
  fixVillain(); villain = VIL[vsel];
  P = {x: 40, y: GROUND, vy: 0, duck: false, walk: 0, jumpHeld: true};
  obs = []; pops = []; t = 0; bonus = 0; lives = 3; inv = 0; shake = 0; clariAnim = 0; overT = 0;
  Object.assign(timers, {baq: 1.4, zab: 4.5, tri: 12, note: 2.5});
  pw = {cd: 0, active: 0}; immune = 0; freeze = 0; parts = []; banner = null; trail = [];
  paused = false; state = 'play'; sent = false; sending = false; sendMsg = ''; myRow = null;
  SFX.ting();
}
const score = () => Math.floor(t * 10) + bonus;
const rnd = (a, b) => a + Math.random() * (b - a);

function hitbox() {
  return P.duck ? {x: P.x + 5, y: P.y - 14, w: 12, h: 14} : {x: P.x + 6, y: P.y - 22, w: 10, h: 22};
}
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function update(dt) {
  shake = Math.max(0, shake - dt);   // o tremor sempre acaba, em qualquer tela
  if (state === 'over') { overT += dt; return; }
  if (state !== 'play' || paused) return;
  t += dt;
  const k = 1 + t / 45;

  // player
  const onGround = P.y >= GROUND;
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const turbo = CH[sel] === 'pandeiro' && pw.active > 0 ? 3 : 1;
  P.x = Math.max(2, Math.min(240, P.x + mv * (P.duck ? 45 : 95) * turbo * dt));
  P.walk = mv && onGround ? P.walk + dt * turbo : 0;
  if (turbo > 1) { trail.unshift({x: P.x, y: P.y, duck: P.duck}); trail.length = Math.min(trail.length, 9); } else trail = [];
  pw.cd = Math.max(0, pw.cd - dt); pw.active = Math.max(0, pw.active - dt); immune = Math.max(0, immune - dt);
  if (CH[sel] === 'clari' && pw.active > 0 && Math.random() < .5)
    burst(P.x + 11 + rnd(-8, 8), P.y - rnd(2, 20), FIRE, 1, 20);
  const frozen = freeze > 0; freeze = Math.max(0, freeze - dt);
  if (keys.jump && onGround && !P.jumpHeld) { P.vy = -300; SFX.jump(); }
  P.jumpHeld = keys.jump;
  P.vy += (keys.down && !onGround ? 1800 : 900) * dt;
  P.y += P.vy * dt;
  if (P.y >= GROUND) { P.y = GROUND; P.vy = 0; }
  P.duck = keys.down && P.y >= GROUND;

  // spawns
  if (!frozen) for (const key in timers) timers[key] -= dt;
  if (timers.baq <= 0) {
    const high = Math.random() < .5;
    const vx = -rnd(130, 170) * k;
    if (villain === 'sombra') {
      obs.push({type: 'orb', x: VIL_X - 4, y: GROUND - (high ? 21 : 8), vx, w: 7, h: 7});
      SFX.whoosh();
    } else {
      obs.push({type: 'baq', x: VIL_X - 6, y: GROUND - (high ? 20 : 7), vx, w: 11, h: 3});
      SFX.ting();
    }
    timers.baq = Math.max(.5, 1.5 - t / 60) * rnd(.75, 1.3);
    clariAnim = .2;
  }
  if (timers.zab <= 0) {
    obs.push({type: 'zab', x: W + 8, y: GROUND - 14, vx: -rnd(70, 100) * k, w: 14, h: 14, roll: 0});
    timers.zab = Math.max(1.8, 4.5 - t / 20) * rnd(.7, 1.3); SFX.dum();
  }
  if (timers.tri <= 0) {
    const tx = Math.max(2, Math.min(235, P.x + 5 + rnd(-24, 24)));
    obs.push({type: 'tri', x: tx, y: -10, vy: 55 * k, w: 11, h: 7});
    timers.tri = Math.max(1.3, 5 - t / 25) * rnd(.7, 1.2);
  }
  if (timers.note <= 0) {
    obs.push({type: 'note', x: W, y: GROUND - rnd(26, 70), vx: -rnd(40, 55), w: 7, h: 8, ph: rnd(0, 6)});
    timers.note = rnd(2.5, 4.5);
  }
  clariAnim = Math.max(0, clariAnim - dt);

  // move + collide
  const hb = hitbox();
  for (const o of obs) {
    if (!frozen) {
      if (o.vx) o.x += o.vx * dt;
      if (o.type === 'zab') o.roll += -o.vx * dt;
      if (o.type === 'tri') { o.y += o.vy * dt; o.vy += 60 * dt; if (o.y + o.h >= GROUND) { o.dead = true; SFX.ting(); } }
      if (o.type === 'note') o.yy = o.y + Math.sin(t * 4 + o.ph) * 3;
    }
    const box = {x: o.x + 1, y: (o.yy ?? o.y) + 1, w: o.w - 2, h: o.h - 2};
    if (!o.dead && overlap(hb, box)) {
      if (o.type === 'note') {
        bonus += 25; o.dead = true; SFX.note();
        pops.push({s: '+25', x: o.x, y: o.yy, t: .8});
      } else if (immune > 0) {
        o.dead = true; burst(o.x + o.w / 2, (o.yy ?? o.y) + o.h / 2, CH[sel] === 'clari' ? FIRE : SPARK, 10);
        bonus += 5; pops.push({s: '+5', x: o.x, y: o.y, t: .6});
      } else if (inv <= 0) {
        lives--; inv = 1.4; shake = .25; o.dead = true; SFX.hit();
        if (lives <= 0) {
          state = 'over'; overT = 0; shake = .5; loadTop();
          if (score() > best) { best = score(); try { localStorage.setItem('fdg_best', best); } catch (e) {} }
        }
      }
    }
    if (o.x < -24) o.dead = true;
  }
  obs = obs.filter(o => !o.dead);
  inv = Math.max(0, inv - dt);
  for (const p of pops) { p.t -= dt; p.y -= 20 * dt; }
  pops = pops.filter(p => p.t > 0);
  for (const q of parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.life -= dt; }
  parts = parts.filter(q => q.life > 0);
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
}

// ---------------------------------------------------------------- drawing
function txt(s, x, y, size = 8, col = OUT, align = 'center', shadow = null) {
  ctx.font = `bold ${size}px "Courier New", monospace`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(s, x + .6, y + .6); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
const FLAGS = ['#e8455a', '#ffcf2e', '#4fc4a0', '#4b5d8f', '#f28c28', '#b6e35a'];

function scene(time) {
  ctx.fillStyle = '#f4ad92'; ctx.fillRect(-8, -8, W + 16, H + 16);
  // soft wall stripes
  ctx.fillStyle = '#efa189';
  for (let x = 0; x < W; x += 24) ctx.fillRect(x, 24, 12, GROUND - 24);
  // bandeirinhas
  for (let row = 0; row < 2; row++) {
    const y0 = 6 + row * 12;
    ctx.fillStyle = OUT;
    for (let x = 0; x <= W; x++) {
      const y = y0 + Math.sin((x / W) * Math.PI) * 6;
      ctx.fillRect(x, Math.round(y), 1, 1);
    }
    for (let i = 0; i < 24; i++) {
      const x = i * 14 + (row ? 7 : 0);
      const y = Math.round(y0 + Math.sin((x / W) * Math.PI) * 6) + 1;
      const sway = Math.round(Math.sin(time * 2 + i) * .6);
      ctx.fillStyle = FLAGS[(i + row * 3) % FLAGS.length];
      for (let r = 0; r < 6; r++) { const wdt = 7 - r - (r % 2); ctx.fillRect(x + Math.ceil((7 - wdt) / 2) + sway, y + r, Math.max(1, wdt), 1); }
    }
  }
  // floor
  ctx.fillStyle = '#c56b4f'; ctx.fillRect(-8, GROUND, W + 16, H - GROUND + 8);
  ctx.fillStyle = OUT; ctx.fillRect(0, GROUND, W, 1);
  ctx.fillStyle = '#a9563f';
  for (let x = 0; x < W; x += 20) ctx.fillRect(x, GROUND + 1, 1, H - GROUND);
  ctx.fillRect(0, GROUND + 9, W, 1);
}

function drawChar(key, x, y, opts = {}) {
  const img = IMG[key];
  if (opts.duck) ctx.drawImage(img, 0, 0, 22, 24, Math.round(x), Math.round(y - 16), 22, 16);
  else ctx.drawImage(img, Math.round(x), Math.round(y - 24 + (opts.bob || 0)));
}

function drawObs(o) {
  if (o.type === 'zab') {
    const f = Math.floor(o.roll / 6) % 4;
    ctx.save(); ctx.translate(Math.round(o.x) + 7, Math.round(o.y) + 7);
    ctx.rotate(-f * Math.PI / 2); ctx.drawImage(IMG.zab, -7, -7); ctx.restore();
  } else if (o.type === 'tri') {
    const a = Math.min(.45, .1 + o.y / 300);
    ctx.fillStyle = `rgba(43,30,63,${a})`;
    ctx.fillRect(Math.round(o.x) + 1, GROUND - 1, 9, 2);
    ctx.drawImage(IMG.tri, Math.round(o.x), Math.round(o.y));
  } else if (o.type === 'baq') {
    ctx.drawImage(IMG.baq, Math.round(o.x), Math.round(o.y));
  } else if (o.type === 'orb') {
    ctx.fillStyle = 'rgba(75,58,112,.55)';
    ctx.fillRect(Math.round(o.x) + 7, Math.round(o.y) + 2, 5, 3);
    ctx.fillStyle = 'rgba(75,58,112,.3)';
    ctx.fillRect(Math.round(o.x) + 12, Math.round(o.y) + 3, 5, 1);
    ctx.drawImage(IMG.orb, Math.round(o.x), Math.round(o.y));
  } else if (o.type === 'note') {
    ctx.drawImage(IMG.note, Math.round(o.x), Math.round(o.yy ?? o.y));
  }
}

function hud() {
  for (let i = 0; i < 3; i++) ctx.drawImage(i < lives ? IMG.heart : IMG.heart0, 6 + i * 9, 30);
  const P0 = POWERS[CH[sel]], ready = pw.cd <= 0;
  txt('★', 9, 43, 7, ready ? '#ffcf2e' : '#8d7a8f', 'center', ready ? OUT : null);
  ctx.fillStyle = OUT; ctx.fillRect(15, 40, 32, 6);
  ctx.fillStyle = '#5d4a66'; ctx.fillRect(16, 41, 30, 4);
  if (pw.active > 0) { ctx.fillStyle = '#f28c28'; ctx.fillRect(16, 41, Math.round(30 * pw.active / P0.dur), 4); }
  else { ctx.fillStyle = ready ? '#ffcf2e' : '#b6a14a'; ctx.fillRect(16, 41, Math.round(30 * (1 - pw.cd / P0.cd)), 4); }
  if (ready && Math.floor(t * 3) % 2 === 0) txt(TOUCH ? T.pwReadyT : T.pwReadyK, 51, 43, 5, OUT, 'left');
  txt(String(score()).padStart(5, '0'), W - 6, 34, 9, OUT, 'right');
  txt(T.rec + ' ' + best, W - 6, 43, 5, '#6b4a5a', 'right');
}

function draw(time) {
  ctx.setTransform(R, 0, 0, R, 0, 0);
  if (shake > 0) ctx.translate(rnd(-2, 2), rnd(-2, 2));
  scene(time);

  if (state === 'menu') {
    txt('FORRÓ DA GAROA', W / 2, 24, 16, '#fff6e4', 'center', OUT);
    txt(T.sub, W / 2, 40, 7, OUT);
    txt(T.mus, 112, 62, 6, row === 0 ? OUT : '#8d6a74');
    txt(T.vil, 266, 62, 6, row === 1 ? OUT : '#8d6a74');
    ctx.fillStyle = OUT;
    for (let y = 58; y < 132; y += 3) ctx.fillRect(213, y, 1, 1);
    const slot = (k, cx, chosen, focus, disabled, player) => {
      if (chosen) {
        ctx.fillStyle = focus ? 'rgba(255,246,228,.6)' : 'rgba(255,246,228,.28)';
        ctx.fillRect(cx - 18, 82, 36, 36);
        ctx.fillStyle = OUT;
        ctx.fillRect(cx - 18, 82, 36, 1); ctx.fillRect(cx - 18, 117, 36, 1);
        ctx.fillRect(cx - 18, 82, 1, 36); ctx.fillRect(cx + 17, 82, 1, 36);
        if (focus && Math.floor(time * 3) % 2 === 0) txt('▼', cx, 77, 6, OUT);
      }
      ctx.globalAlpha = disabled ? .3 : 1;
      let bob = chosen && focus ? Math.round(Math.sin(time * 6)) : 0;
      if (k === 'sombra') bob += Math.round(Math.sin(time * 3) * 2) - 2;
      drawChar(player ? PK(k) : k, cx - 11, 112, {bob});
      ctx.globalAlpha = 1;
      if (disabled) { txt('✕', cx, 98, 12, '#c8323a'); }
      txt(nameOf(k), cx, 127, 6, chosen ? OUT : '#7d5a66');
    };
    CH.forEach((k, i) => slot(k, MENU_X[i], i === sel, row === 0, false, true));
    VIL.forEach((k, i) => slot(k, VIL_MX[i], i === vsel, row === 1, k === CH[sel]));
    txt('★ ' + T.pw[CH[sel]], 112, 136, 5, OUT);
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) txt(TOUCH ? T.startT : T.startK, W / 2, 146, 8, '#fff6e4', 'center', OUT);
    txt(TOUCH ? T.menuT : T.menuK, W / 2, 161, 5, '#fff6e4');
    txt(TOUCH ? T.ctrlT : T.ctrlK, W / 2, 171, 5, '#fff6e4');
    return;
  }

  // play / over
  if (villain === 'sombra') {
    ctx.fillStyle = 'rgba(43,30,63,.22)'; ctx.fillRect(-8, -8, W + 16, H + 16);
    ctx.fillStyle = 'rgba(21,13,36,.35)'; ctx.fillRect(VIL_X + 4, GROUND - 2, 14, 2);
    drawChar('sombra', VIL_X, GROUND, {bob: Math.round(Math.sin(time * 3) * 2) - 4 + (clariAnim > 0 ? -2 : 0)});
  } else drawChar('clari', VIL_X, GROUND, {bob: clariAnim > 0 ? -2 : 0});
  for (const o of obs) drawObs(o);
  if (freeze > 0 && state === 'play') {
    ctx.fillStyle = 'rgba(120,170,230,.28)'; ctx.fillRect(-8, -8, W + 16, H + 16);
    ctx.fillStyle = 'rgba(230,245,255,.5)';
    for (let i = 0; i < 24; i++) ctx.fillRect((i * 53 + 17) % W, (i * 37 + 11) % (GROUND - 30) + 20, 1, 1);
  }
  const blink = inv > 0 && Math.floor(inv * 12) % 2 === 0;
  if (!blink && state === 'play') {
    const bob = P.walk ? -Math.round(Math.abs(Math.sin(P.walk * 14))) : 0;
    trail.forEach((g, i) => { if (i % 3 === 2) { ctx.globalAlpha = .35 - i * .03; drawChar(PK(CH[sel]), g.x, g.y, {duck: g.duck}); } });
    ctx.globalAlpha = 1;
    if (CH[sel] === 'clari' && pw.active > 0) {
      const r = 15 + Math.sin(time * 20) * 1.5;
      ctx.fillStyle = 'rgba(255,140,40,.22)';
      ctx.beginPath(); ctx.arc(P.x + 11, P.y - 11, r, 0, 7); ctx.fill();
    }
    drawChar(PK(CH[sel]), P.x, P.y, {duck: P.duck, bob});
    if (CH[sel] === 'pandeiro' && pw.active > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.fillStyle = '#eef1f7'; ctx.fillRect(Math.round(P.x) + 2, Math.round(P.y) - 9, 2, 2); ctx.fillRect(Math.round(P.x) + 7, Math.round(P.y) - 4, 2, 2);
    }
  }
  for (const q of parts) { ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); }
  for (const p of pops) txt(p.s, p.x + 3, p.y, 6, '#fff6e4', 'center', OUT);
  if (banner && state === 'play') txt(banner.s, W / 2, 66 - (1.2 - banner.t) * 6, 11, '#ffcf2e', 'center', OUT);
  hud();

  if (paused) {
    ctx.setTransform(R, 0, 0, R, 0, 0); ctx.fillStyle = 'rgba(43,30,63,.55)'; ctx.fillRect(0, 0, W, H);
    txt(T.pause, W / 2, H / 2, 14, '#fff6e4');
  }
  if (state === 'over') {
    drawChar(PK(CH[sel]), P.x, GROUND, {duck: true});
    ctx.setTransform(R, 0, 0, R, 0, 0); ctx.fillStyle = 'rgba(43,30,63,.6)'; ctx.fillRect(0, 0, W, H);
    if (!sbOn()) {
      txt(T.over, W / 2, 58, 16, '#ffcf2e', 'center', OUT);
      txt(T.pts + score(), W / 2, 82, 9, '#fff6e4');
      txt(T.rec + ' : ' + best, W / 2, 96, 7, '#fff6e4');
      if (overT > .6 && Math.floor(overT * 2) % 2 === 0)
        txt(TOUCH ? T.againT : T.againK, W / 2, 122, 7, '#fff6e4');
    } else {
      txt(T.over, W / 2, 18, 14, '#ffcf2e', 'center', OUT);
      txt(T.pts + score() + '   ·   ' + T.rec + ' : ' + best, W / 2, 33, 7, '#fff6e4');
      if (sendMsg) txt(sendMsg, W / 2, 47, 6, '#ffcf2e');
      board(63);
      const typing = document.activeElement === nomeEl;
      if (typing) txt(T.typing, W / 2, 140, 6, '#fff6e4');
      else if (overT > .6 && Math.floor(overT * 2) % 2 === 0)
        txt(TOUCH ? T.againT : T.againK, W / 2, 140, 7, '#fff6e4');
    }
    txt(TOUCH ? T.backT : T.backK, 8, 166, 6, '#f4ad92', 'left');
  }
}

// ---------------------------------------------------------------- poderes especiais
const POWERS = {clari: {dur: 5, cd: 15}, leo: {dur: .6, cd: 8}, pandeiro: {dur: 5, cd: 14}, sanfona: {dur: 3, cd: 14}};
const FIRE = ['#ffcf2e', '#f28c28', '#e8455a', '#fff1a8'];
const SPARK = ['#eef1f7', '#b3aedb', '#9ad9ff', '#ffcf2e'];
const TP = ['#c9a8ff', '#9ad9ff', '#fff6e4'];
function burst(x, y, cols, n, speed = 70) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random());
    parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .3, g: speed * 1.5,
      life: .35 + Math.random() * .45, col: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1});
  }
}
const danger = o => o.type !== 'note';
function usePower() {
  if (!P || pw.cd > 0) return;
  const who = CH[sel], cfg = POWERS[who];
  pw.cd = cfg.cd; pw.active = cfg.dur;
  banner = {s: T.pw[who] + '!', t: 1.2};
  const cx = P.x + 11, cy = P.y - 12;
  if (who === 'clari') {                       // explode em fogo + imune 5 s
    immune = cfg.dur; shake = .2;
    burst(cx, cy, FIRE, 46, 120);
    for (const o of obs) if (danger(o) && Math.hypot(o.x + o.w / 2 - cx, (o.yy ?? o.y) + o.h / 2 - cy) < 60) {
      o.dead = true; burst(o.x + o.w / 2, o.y + o.h / 2, FIRE, 8);
    }
    SFX.fire();
  } else if (who === 'leo') {                  // teletransporte para o ponto mais seguro
    let bestX = P.x, bestScore = -1;
    for (let x = 4; x <= 236; x += 6) {
      if (Math.abs(x - P.x) < 50) continue;
      let d = 999;
      for (const o of obs) if (danger(o)) d = Math.min(d, Math.abs(o.x + o.w / 2 - (x + 11)));
      const sc = Math.min(d, 140) + Math.random() * 6;
      if (sc > bestScore) { bestScore = sc; bestX = x; }
    }
    burst(cx, cy, TP, 24, 60);
    P.x = bestX; immune = cfg.dur;
    burst(P.x + 11, cy, TP, 24, 60);
    SFX.teleport();
  } else if (who === 'pandeiro') {             // 3x mais rápido por 5 s
    burst(cx, cy, SPARK, 20, 70);
    SFX.turbo();
  } else if (who === 'sanfona') {              // congela o cenário por 3 s
    freeze = cfg.dur;
    burst(cx, cy, ['#9ad9ff', '#e6f4ff', '#6fa8dc'], 30, 90);
    SFX.freeze();
  }
}

// ---------------------------------------------------------------- placar online (Supabase)
const SB = {url: 'https://wcibtrnuzywslstkotcf.supabase.co', key: '__SUPABASE_KEY__'};
const sbOn = () => !!SB.key && !SB.key.startsWith('__');
const nickEl = document.getElementById('nick'), nomeEl = document.getElementById('nome');
nomeEl.placeholder = T.name; document.getElementById('enviar').textContent = T.send;
try { nomeEl.value = localStorage.getItem('fdg_nome') || ''; } catch (e) {}
let top10 = null, boardErr = false, sent = false, sending = false, sendMsg = '', myRow = null, formShown = false;

function sbHeaders(extra = {}) {
  const h = {apikey: SB.key, 'Content-Type': 'application/json', ...extra};
  if (SB.key.startsWith('eyJ')) h.Authorization = 'Bearer ' + SB.key;   // chave anon antiga (JWT)
  return h;
}
async function loadTop() {
  if (!sbOn()) return;
  try {
    const r = await fetch(`${SB.url}/rest/v1/scores?select=nome,pontos,musico,vilao&order=pontos.desc,created_at.asc&limit=10`,
      {headers: sbHeaders()});
    if (!r.ok) throw new Error(r.status);
    top10 = await r.json(); boardErr = false;
  } catch (e) { boardErr = true; }
}
nickEl.addEventListener('submit', async e => {
  e.preventDefault();
  const nome = nomeEl.value.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  if (!nome || sending || sent) return;
  sending = true;
  try { localStorage.setItem('fdg_nome', nome); } catch (err) {}
  try {
    const r = await fetch(`${SB.url}/rest/v1/scores`, {method: 'POST', headers: sbHeaders({Prefer: 'return=minimal'}),
      body: JSON.stringify({nome, pontos: score(), musico: CH[sel], vilao: villain})});
    if (!r.ok) throw new Error(r.status);
    sent = true; myRow = {nome, pontos: score()}; sendMsg = T.sent; nomeEl.blur();
    SFX.note(); await loadTop();
  } catch (err) { sendMsg = T.sendErr; }
  sending = false;
});
function syncForm() {
  const show = sbOn() && state === 'over' && !sent && score() > 0 && overT > .5;
  if (show !== formShown) {
    formShown = show; nickEl.style.display = show ? 'flex' : 'none';
    if (show && !TOUCH) { nomeEl.focus(); nomeEl.select(); }
    if (!show && document.activeElement === nomeEl) nomeEl.blur();
  }
}
function board(y0) {
  txt(T.top, W / 2, y0, 7, '#ffcf2e', 'center', OUT);
  if (!top10) { txt(boardErr ? T.off : T.loading, W / 2, y0 + 22, 6, '#fff6e4'); return; }
  if (!top10.length) { txt(T.first, W / 2, y0 + 22, 6, '#fff6e4'); return; }
  let mineShown = false;
  top10.forEach((r, i) => {
    const x = i < 5 ? 26 : 170, y = y0 + 12 + (i % 5) * 11;
    const mine = !mineShown && myRow && r.nome === myRow.nome && r.pontos === myRow.pontos;
    if (mine) mineShown = true;
    const c = mine ? '#ffcf2e' : '#fff6e4';
    txt((i + 1) + '.', x + 10, y, 6, c, 'right');
    txt(r.nome, x + 14, y, 6, c, 'left');
    txt(String(r.pontos), x + 124, y, 6, c, 'right');
  });
}
loadTop();

let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  update(dt); draw(now / 1000); syncForm();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
