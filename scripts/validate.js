import { Chess } from 'chess.js';
import { OPENINGS } from '../src/openings.js';
let errors = 0, total = 0;
for (const o of OPENINGS) for (const v of o.variants) {
  total++;
  const c = new Chess();
  for (const [i, m] of v.moves.split(' ').entries()) {
    const ok = c.moves().some((s) => s.replace(/[+#]/g, "") === m.replace(/[+#]/g, ""));
    if (!ok) { console.error(`SAN no canónica ${o.id}/${v.id} #${i}: ${m}`); errors++; break; }
    try { c.move(m); } catch { console.error(`ERROR ${o.id}/${v.id} jugada #${i}: ${m}`); errors++; break; }
  }
  for (const k of Object.keys(v.notes || {})) if (+k >= v.moves.split(' ').length) { console.error(`Nota fuera de rango ${o.id}/${v.id}: ${k}`); errors++; }
}
console.log(`${total} variantes, ${errors} errores`);
process.exit(errors ? 1 : 0);
