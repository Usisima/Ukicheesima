import { Chess } from 'chess.js';
import { OPENINGS, findVariant } from './openings.js';

const $app = document.getElementById('app');
const $title = document.getElementById('title');
const $back = document.getElementById('back');

const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const PIECE_ES = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
const GROUPS = [
  { id: 'e4', name: 'Aperturas de 1.e4' },
  { id: 'd4', name: 'Aperturas de 1.d4' },
  { id: 'otras', name: 'Otras aperturas' },
];

// ---------- Progreso ----------
const STORE = 'aperturas-progreso-v1';
const progress = JSON.parse(localStorage.getItem(STORE) || '{}');
const save = () => localStorage.setItem(STORE, JSON.stringify(progress));
const key = (o, v) => `${o}/${v}`;
const isMastered = (o, v) => !!progress[key(o, v)]?.mastered;

function totals() {
  let total = 0, done = 0;
  for (const o of OPENINGS) for (const v of o.variants) { total++; if (isMastered(o.id, v.id)) done++; }
  return { total, done };
}

// Notación en español: C=caballo, A=alfil, T=torre, D=dama, R=rey
const toEs = (san) => san.replace(/[KQRBN]/g, (p) => PIECE_ES[p]);
const strip = (san) => san.replace(/[+#]/g, '');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- Router ----------
let cleanup = null;
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  window.scrollTo(0, 0);
  if (parts[0] === 'o') return viewOpening(parts[1]);
  if (parts[0] === 's' || parts[0] === 'p') return viewBoard(parts[0], parts[1], parts[2], parts[3] === 'r');
  return viewHome();
}
window.addEventListener('hashchange', route);
$back.addEventListener('click', () => history.back());

function setHeader(title, showBack) {
  $title.textContent = title;
  $back.hidden = !showBack;
}

// ---------- Inicio ----------
function viewHome() {
  setHeader('Aperturas de Ajedrez', false);
  const { total, done } = totals();
  const nOpen = OPENINGS.length;
  let html = `
    <div class="hero">
      <h2>♞ Aprende aperturas</h2>
      <p>Estudia cada variante jugada a jugada y luego practícala de memoria contra la app.</p>
      <div class="stats">
        <div class="stat"><b>${nOpen}</b><span>aperturas</span></div>
        <div class="stat"><b>${total}</b><span>variantes</span></div>
        <div class="stat"><b>${done}</b><span>dominadas</span></div>
      </div>
      <div class="bar"><i style="width:${(done / total) * 100}%"></i></div>
      <div class="row" style="display:flex;gap:8px;margin-top:12px">
        <button class="btn primary" id="random">🎲 Repaso aleatorio</button>
      </div>
    </div>`;
  for (const g of GROUPS) {
    html += `<div class="section-title">${g.name}</div>`;
    for (const o of OPENINGS.filter((x) => x.group === g.id)) {
      const d = o.variants.filter((v) => isMastered(o.id, v.id)).length;
      html += `
        <button class="card" data-op="${o.id}">
          <h3><span>${esc(o.name)}</span><span class="eco">${o.eco}</span></h3>
          <p>${esc(o.desc)}</p>
          <div class="bar"><i style="width:${(d / o.variants.length) * 100}%"></i></div>
          <p style="margin-top:6px;font-size:.75rem">${d}/${o.variants.length} variantes dominadas</p>
        </button>`;
    }
  }
  $app.innerHTML = html;
  $app.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => (location.hash = `#/o/${b.dataset.op}`)));
  document.getElementById('random').addEventListener('click', () => {
    const all = OPENINGS.flatMap((o) => o.variants.map((v) => [o.id, v.id]));
    const pending = all.filter(([o, v]) => !isMastered(o, v));
    const pool = pending.length ? pending : all;
    const [o, v] = pool[Math.floor(Math.random() * pool.length)];
    location.hash = `#/p/${o}/${v}/r`;
  });
}

// ---------- Apertura ----------
function viewOpening(opId) {
  const o = OPENINGS.find((x) => x.id === opId);
  if (!o) return (location.hash = '#/');
  setHeader(o.name, true);
  let html = `<p class="desc">${esc(o.desc)}</p>`;
  for (const v of o.variants) {
    const m = isMastered(o.id, v.id);
    const sans = v.moves.split(' ');
    const preview = sans.slice(0, 8).map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}.` : '') + toEs(s)).join(' ') + (sans.length > 8 ? ' …' : '');
    html += `
      <div class="card variant">
        <h3><span>${esc(v.name)}</span><span class="badge ${m ? 'ok' : ''}">${m ? '✓ Dominada' : v.side === 'w' ? 'Blancas' : 'Negras'}</span></h3>
        <p>${esc(v.desc)}</p>
        <div class="moves-preview">${preview}</div>
        <div class="row">
          <button class="btn" data-go="#/s/${o.id}/${v.id}">📖 Estudiar</button>
          <button class="btn primary" data-go="#/p/${o.id}/${v.id}">🎯 Practicar</button>
        </div>
      </div>`;
  }
  $app.innerHTML = html;
  $app.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => (location.hash = b.dataset.go)));
}

// ---------- Tablero ----------
function createBoard(el, onSquare) {
  let flipped = false;
  const files = 'abcdefgh';
  function render(game, opts = {}) {
    const { selected, dots = [], last, hint, wrong } = opts;
    const board = game.board();
    let html = '';
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const rr = flipped ? 7 - r : r;
        const ff = flipped ? 7 - f : f;
        const sq = files[ff] + (8 - rr);
        const p = board[rr][ff];
        const cls = ['sq', (rr + ff) % 2 ? 'd' : 'l'];
        if (last && (last.from === sq || last.to === sq)) cls.push('last');
        if (selected === sq) cls.push('sel');
        if (hint === sq) cls.push('hint');
        if (wrong === sq) cls.push('wrong');
        if (dots.includes(sq)) cls.push('dot', p ? 'cap' : '');
        let inner = '';
        if (r === 7) inner += `<span class="coord f">${files[ff]}</span>`;
        if (f === 0) inner += `<span class="coord r">${8 - rr}</span>`;
        if (p) inner += `<span class="pc ${p.color}">${GLYPH[p.type]}︎</span>`;
        html += `<div class="${cls.join(' ')}" data-sq="${sq}">${inner}</div>`;
      }
    }
    el.innerHTML = html;
  }
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-sq]');
    if (t) onSquare(t.dataset.sq);
  });
  return {
    render,
    flip() { flipped = !flipped; },
    setFlipped(v) { flipped = v; },
    shake() { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); },
  };
}

function viewBoard(mode, opId, varId, isRandom) {
  const found = findVariant(opId, varId);
  if (!found) return (location.hash = '#/');
  const { opening, variant } = found;
  const line = variant.moves.split(' ');
  const notes = variant.notes || {};
  setHeader(isRandom ? 'Repaso: ' + opening.name : variant.name, true);

  $app.innerHTML = `
    ${isRandom ? `<p class="desc"><b>${esc(opening.name)}</b> — adivina la variante jugando.</p>` : `<p class="desc">${esc(opening.name)} · ${esc(variant.desc)}</p>`}
    <div class="seg" id="seg">
      <button data-m="s" class="${mode === 's' ? 'on' : ''}">📖 Estudiar</button>
      <button data-m="p" class="${mode === 'p' ? 'on' : ''}">🎯 Practicar</button>
    </div>
    <div class="board-wrap"><div class="board" id="board"></div></div>
    <div class="status" id="status"></div>
    <div class="controls" id="controls"></div>
    <div class="movelist" id="movelist"></div>`;

  document.querySelectorAll('#seg button').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.m !== mode) location.replace(`#/${b.dataset.m}/${opId}/${varId}${isRandom ? '/r' : ''}`);
    })
  );

  const $status = document.getElementById('status');
  const $controls = document.getElementById('controls');
  const $moves = document.getElementById('movelist');
  const game = new Chess();
  let ply = 0; // jugadas ya realizadas
  let last = null;
  const timers = [];
  cleanup = () => timers.forEach(clearTimeout);

  function renderMoveList(onClick) {
    let h = '';
    line.forEach((s, i) => {
      if (i % 2 === 0) h += `<span class="n">${i / 2 + 1}.</span>`;
      const cls = i === ply - 1 ? 'cur' : i >= ply ? 'future' : '';
      const shown = mode === 'p' && i >= ply ? '···' : toEs(s);
      h += `<span class="m ${cls}" data-i="${i}">${shown}</span> `;
    });
    $moves.innerHTML = h;
    if (onClick) $moves.querySelectorAll('[data-i]').forEach((x) => x.addEventListener('click', () => onClick(+x.dataset.i + 1)));
  }

  function moveLabel(i) {
    return `${Math.floor(i / 2) + 1}.${i % 2 ? '..' : ''} ${toEs(line[i])}`;
  }

  // ----- Modo estudio -----
  if (mode === 's') {
    const board = createBoard(document.getElementById('board'), () => {});
    board.setFlipped(variant.side === 'b');
    const goTo = (n) => {
      n = Math.max(0, Math.min(line.length, n));
      game.reset();
      last = null;
      for (let i = 0; i < n; i++) last = game.move(line[i]);
      ply = n;
      update();
    };
    const update = () => {
      board.render(game, { last });
      if (ply === 0) {
        $status.className = 'status';
        $status.innerHTML = `Pulsa <b>▶</b> para avanzar jugada a jugada. ${variant.side === 'w' ? 'Esta línea se juega con <b>blancas</b>.' : 'Esta línea se juega con <b>negras</b>.'}`;
      } else {
        const note = notes[ply - 1];
        $status.className = 'status';
        $status.innerHTML = `<span class="mv">${moveLabel(ply - 1)}</span>${note ? esc(note) : ply === line.length ? '¡Fin de la línea! Ahora prueba a practicarla.' : ''}`;
      }
      $controls.querySelectorAll('button').forEach((b) => {
        if (b.dataset.a === 'start' || b.dataset.a === 'prev') b.disabled = ply === 0;
        if (b.dataset.a === 'next' || b.dataset.a === 'end') b.disabled = ply === line.length;
      });
      renderMoveList(goTo);
    };
    $controls.innerHTML = `
      <button class="btn" data-a="flip">⇅</button>
      <button class="btn" data-a="start">⏮</button>
      <button class="btn" data-a="prev">◀</button>
      <button class="btn primary" data-a="next">▶</button>
      <button class="btn" data-a="end">⏭</button>`;
    $controls.addEventListener('click', (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'flip') { board.flip(); update(); }
      if (a === 'start') goTo(0);
      if (a === 'prev') goTo(ply - 1);
      if (a === 'next') goTo(ply + 1);
      if (a === 'end') goTo(line.length);
    });
    goTo(0);
    return;
  }

  // ----- Modo práctica -----
  let side = variant.side;
  let selected = null;
  let errors = 0;
  let hintSq = null;
  let wrongSq = null;
  let missesThisMove = 0;
  let busy = false;
  const board = createBoard(document.getElementById('board'), onSquare);

  $controls.innerHTML = `
    <button class="btn" data-a="side">Jugar con ${side === 'w' ? 'negras' : 'blancas'}</button>
    <button class="btn" data-a="hint">💡 Pista</button>
    <button class="btn" data-a="show">👁 Ver</button>
    <button class="btn" data-a="restart">↺</button>`;
  $controls.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'side') { side = side === 'w' ? 'b' : 'w'; e.target.closest('button').textContent = `Jugar con ${side === 'w' ? 'negras' : 'blancas'}`; start(); }
    if (a === 'restart') start();
    if (a === 'hint') giveHint();
    if (a === 'show') showMove();
  });

  function expectedMove() {
    if (ply >= line.length) return null;
    return game.moves({ verbose: true }).find((m) => strip(m.san) === strip(line[ply]));
  }
  function draw() {
    const dots = selected ? game.moves({ square: selected, verbose: true }).map((m) => m.to) : [];
    board.render(game, { selected, dots, last, hint: hintSq, wrong: wrongSq });
    renderMoveList();
  }
  function setStatus(html, cls = '') { $status.className = 'status ' + cls; $status.innerHTML = html; }

  function start() {
    timers.forEach(clearTimeout);
    game.reset();
    ply = 0; last = null; selected = null; errors = 0; hintSq = null; wrongSq = null; missesThisMove = 0; busy = false;
    board.setFlipped(side === 'b');
    draw();
    setStatus(`Juegas con <b>${side === 'w' ? 'blancas' : 'negras'}</b>. Reproduce la línea de memoria: toca una pieza y luego su casilla.`);
    nextTurn();
  }

  function nextTurn() {
    if (ply >= line.length) return finish();
    if (game.turn() !== side) {
      busy = true;
      timers.push(setTimeout(() => {
        last = game.move(line[ply]);
        ply++;
        busy = false;
        draw();
        const note = notes[ply - 1];
        setStatus(`<span class="mv">${moveLabel(ply - 1)}</span>${note ? esc(note) : 'Tu turno.'}`);
        nextTurn();
      }, 550));
    }
  }

  function onSquare(sq) {
    if (busy || ply >= line.length || game.turn() !== side) return;
    const piece = game.get(sq);
    if (selected) {
      const legal = game.moves({ square: selected, verbose: true }).find((m) => m.to === sq);
      if (legal) return tryMove(legal);
      if (piece && piece.color === side) { selected = sq; return draw(); }
      selected = null; return draw();
    }
    if (piece && piece.color === side) { selected = sq; draw(); }
  }

  function tryMove(m) {
    const exp = expectedMove();
    selected = null;
    if (exp && exp.from === m.from && exp.to === m.to) {
      last = game.move(exp.san);
      ply++;
      hintSq = null; wrongSq = null; missesThisMove = 0;
      draw();
      const note = notes[ply - 1];
      setStatus(`<span class="mv">✓ ${moveLabel(ply - 1)}</span>${note ? esc(note) : '¡Correcto!'}`, 'ok');
      nextTurn();
    } else {
      errors++;
      missesThisMove++;
      wrongSq = m.to;
      board.shake();
      if (missesThisMove >= 2 && exp) hintSq = exp.from;
      draw();
      timers.push(setTimeout(() => { wrongSq = null; draw(); }, 600));
      setStatus(`✗ ${toEs(m.san)} no es la jugada de esta línea.${missesThisMove >= 2 ? ' Te marco la pieza que debes mover.' : ' Inténtalo de nuevo.'}`, 'bad');
    }
  }

  function giveHint() {
    const exp = expectedMove();
    if (!exp || game.turn() !== side || busy) return;
    if (hintSq !== exp.from) errors++;
    hintSq = exp.from;
    draw();
    setStatus('💡 Mueve la pieza marcada en azul.');
  }
  function showMove() {
    const exp = expectedMove();
    if (!exp || game.turn() !== side || busy) return;
    errors++;
    setStatus(`👁 La jugada era <b>${toEs(exp.san)}</b>.`, 'bad');
    tryMove(exp);
  }

  function finish() {
    const k = key(opId, varId);
    const p = progress[k] || { plays: 0 };
    p.plays++;
    p.best = p.best == null ? errors : Math.min(p.best, errors);
    if (errors === 0) p.mastered = true;
    progress[k] = p;
    save();
    const stars = errors === 0 ? '⭐⭐⭐' : errors <= 2 ? '⭐⭐' : '⭐';
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `
      <div class="dialog">
        <div class="big">${stars}</div>
        <h2>${errors === 0 ? '¡Perfecto!' : '¡Línea completada!'}</h2>
        ${isRandom ? `<p>Era: <b>${esc(variant.name)}</b></p>` : ''}
        <p>${errors === 0 ? 'Sin errores. Variante marcada como dominada.' : `Cometiste ${errors} error${errors > 1 ? 'es' : ''}. Repítela sin fallos para dominarla.`}</p>
        <div class="row">
          <button class="btn" data-a="again">↺ Repetir</button>
          <button class="btn primary" data-a="next">${isRandom ? '🎲 Otra' : 'Volver'}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    const prevCleanup = cleanup;
    cleanup = () => { prevCleanup(); close(); };
    ov.querySelector('[data-a=again]').addEventListener('click', () => { close(); start(); });
    ov.querySelector('[data-a=next]').addEventListener('click', () => {
      close();
      if (isRandom) {
        const all = OPENINGS.flatMap((o) => o.variants.map((v) => [o.id, v.id]));
        const pending = all.filter(([o, v]) => !isMastered(o, v) && !(o === opId && v === varId));
        const pool = pending.length ? pending : all;
        const [o, v] = pool[Math.floor(Math.random() * pool.length)];
        location.replace(`#/p/${o}/${v}/r`);
      } else history.back();
    });
  }

  start();
}

route();
