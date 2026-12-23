// Ejecutar con node edicion/verificar.mjs desde la raíz del proyecto.
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
globalThis.window = globalThis;
const html = fs.readFileSync("index.html", "utf8");
for (const [, path] of html.matchAll(/<script src="([^"]+)"/g)) {
  const code = fs.readFileSync(path, "utf8");
  if (path.endsWith("/atlas.js")) {
    new vm.Script(code, {filename:path});
    // Evaluar el modelo de lectura sin necesitar el DOM.
    vm.runInThisContext(code.split("function search(q,list=entries)")[0] +
      "Object.assign(window,{entries,contexts,guides,paths,works});})();");
  } else vm.runInThisContext(code, {filename:path});
}
const db = ATLAS_DB;
assert.equal(entries.length, paths.size, "URL duplicada");
for (const x of entries) {
  assert.ok(works(x).length, x.path);
  for (const id of x.workIds) assert.ok(db.works[id], x.path+" → "+id);
}
for (const c of Object.values(db.concepts)) {
  assert.ok(c.definition && !/pendiente de normalización/i.test(c.definition), c.id);
  for (const k of c.workIds) assert.ok(db.works[k].conceptIds.includes(c.id),c.id);
}
for (const w of Object.values(db.works)) {
  assert.ok(w.problemIds.length, w.title);
  assert.ok(contexts.some(c=>c.works.includes(w.id)&&c.places.some(p=>p.works.includes(w.id))), w.title);
  for (const field of ["summary","architecture","debates","reception","comparisons","secondary","study"]) {
    assert.ok(guides[w.id][field]?.length, w.title+" · "+field);
  }
}
for (const r of RECORRIDOS) {
  assert.ok(r.options[r.answer] && r.reason, r.id);
  for(const [id,loc,comment,kind,url] of r.steps) {
    assert.ok(db.works[id] && loc && comment && kind && new URL(url).protocol==="https:",r.id);
  }
}
console.log(entries.length+" entradas con URL única. Corpus, glosario, recorridos y asignaciones de contexto verificados.");

// Comprobar la cartografía, las obras enlazadas y la presencia de las bases.
const vistos = new Set();
const ubicadas = new Set();
for (const m of LAMINAS) {
  assert.ok(!vistos.has(m.id),m.id);
  vistos.add(m.id);
  assert.ok(contexts[m.p] && m.note && m.refs.length && m.fills.length, m.id);
  const img = fs.readFileSync('edicion/mapas/'+m.id+'.webp');
  assert.equal(img.toString('ascii',8,12),'WEBP',m.id);
  assert.ok(m.spots.some(p=>p.w.length),m.id);
  for(const p of m.spots) {
    assert.ok(p.x>0 && p.x<1100 && p.y>0 && p.y<688 && p.l.length===2, m.id+' '+p.n);
    for(const id of p.w) {
      assert.ok(db.works[id] && p.note,m.id+' '+id);
      ubicadas.add(id);
    }
  }
}
assert.equal(ubicadas.size,Object.keys(db.works).length);
console.log(vistos.size+' láminas y '+ubicadas.size+' obras ubicadas.');
