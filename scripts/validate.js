import { Chess } from 'chess.js';
import { OPENINGS } from '../src/openings.js';
import { ALTERNATIVES, altLine } from '../src/alternatives.js';
let errors = 0, total = 0, nalts = 0;
const norm = (s) => s.replace(/[+#]/g, '');
function check(label, moves) {
  const c = new Chess();
  for (const [i, m] of moves.entries()) {
    if (!c.moves().some((s) => norm(s) === norm(m))) { console.error(`ERROR ${label} #${i}: ${m}`); errors++; return false; }
    c.move(m);
  }
  return true;
}
const keys = new Set();
for (const o of OPENINGS) for (const v of o.variants) {
  total++;
  const k = `${o.id}/${v.id}`; keys.add(k);
  const line = v.moves.split(' ');
  check(k, line);
  for (const n of Object.keys(v.notes || {})) if (+n >= line.length) { console.error(`Nota fuera de rango ${k}: ${n}`); errors++; }
  const alts = ALTERNATIVES[k] || [];
  if (!alts.length) console.warn(`Sin desviaciones: ${k}`);
  for (const a of alts) {
    nalts++;
    const rivalParity = v.side === 'w' ? 1 : 0;
    if (a.at % 2 !== rivalParity) { console.error(`${k} "${a.name}": at=${a.at} no es turno del rival`); errors++; }
    if (a.at >= line.length || norm(line[a.at]) === norm(a.move)) { console.error(`${k} "${a.name}": no es una desviación`); errors++; }
    check(`${k} alt "${a.name}"`, altLine(line, a));
  }
}
for (const k of Object.keys(ALTERNATIVES)) if (!keys.has(k)) { console.error(`Clave desconocida: ${k}`); errors++; }
console.log(`${total} variantes, ${nalts} desviaciones, ${errors} errores`);
process.exit(errors ? 1 : 0);
