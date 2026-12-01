#!/usr/bin/env node
/**
 * Generador de semillas de AtomReactChamber.
 *
 * Única fuente de verdad: db/data/catalogo.json y db/data/juego.json.
 * Produce:
 *   - db/changelog/sql/900-semilla-catalogo.sql  (Liquibase, runOnChange, upserts idempotentes)
 *   - db/changelog/sql/901-semilla-juego.sql     (Liquibase, runOnChange, upserts idempotentes)
 *   - frontend/src/data/contenido.generated.json (modo offline del frontend)
 *
 * Uso: npm run seed:generate
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const catalogo = read('db/data/catalogo.json');
const juego = read('db/data/juego.json');

/** Literal SQL seguro (comillas simples escapadas). */
const q = (v) => {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return `'${String(v).replace(/'/g, "''")}'`;
};
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;
const arr = (a) => `ARRAY[${a.map(q).join(', ')}]::text[]`;
const header = '--liquibase formatted sql\n-- ARCHIVO GENERADO por db/scripts/generate-seed.mjs — no editar a mano.\n';

/* ------------------------------ catálogo ------------------------------ */
let cat = header;
cat += '\n--changeset adriana.laos:900-1 runOnChange:true comment:Semilla de roles\n';
cat += `INSERT INTO rol (codigo, nombre) VALUES ('estudiante', 'Estudiante'), ('docente', 'Docente'), ('admin', 'Administrador')\nON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre;\n`;
cat += '--rollback DELETE FROM rol;\n';

cat += '\n--changeset adriana.laos:900-2 runOnChange:true comment:Semilla de elementos\n';
cat += 'INSERT INTO elemento (simbolo, nombre, numero_atomico, color_hex, brillo_hex, radio_px) VALUES\n';
cat += catalogo.elementos.map((e) => `  (${[e.simbolo, e.nombre, e.numero_atomico, e.color, e.brillo, e.radio_px].map(q).join(', ')})`).join(',\n');
cat += '\nON CONFLICT (simbolo) DO UPDATE SET nombre = EXCLUDED.nombre, numero_atomico = EXCLUDED.numero_atomico, color_hex = EXCLUDED.color_hex, brillo_hex = EXCLUDED.brillo_hex, radio_px = EXCLUDED.radio_px;\n';
cat += '--rollback DELETE FROM elemento;\n';

cat += '\n--changeset adriana.laos:900-3 runOnChange:true comment:Semilla de especies y su geometría\n';
cat += 'INSERT INTO especie (codigo, formula, nombre, masa_molar, dhf_kj_mol, punto_fusion_k, punto_ebull_k, dhvap_kj_mol, p_triple_atm, t_triple_k, dhvap_triple, pubchem_cid, es_radical, inyectable, orden) VALUES\n';
cat += catalogo.especies.map((s, i) => `  (${[s.codigo, s.formula, s.nombre, s.masa_molar, s.dhf, s.pf, s.pe, s.dhvap,
  s.sublimacion?.p_triple_atm, s.sublimacion?.t_triple_k, s.sublimacion?.dhvap_triple, s.cid, !!s.radical, !!s.inyectable, i + 1].map(q).join(', ')})`).join(',\n');
cat += `\nON CONFLICT (codigo) DO UPDATE SET formula = EXCLUDED.formula, nombre = EXCLUDED.nombre, masa_molar = EXCLUDED.masa_molar,
  dhf_kj_mol = EXCLUDED.dhf_kj_mol, punto_fusion_k = EXCLUDED.punto_fusion_k, punto_ebull_k = EXCLUDED.punto_ebull_k,
  dhvap_kj_mol = EXCLUDED.dhvap_kj_mol, p_triple_atm = EXCLUDED.p_triple_atm, t_triple_k = EXCLUDED.t_triple_k,
  dhvap_triple = EXCLUDED.dhvap_triple, pubchem_cid = EXCLUDED.pubchem_cid, es_radical = EXCLUDED.es_radical,
  inyectable = EXCLUDED.inyectable, orden = EXCLUDED.orden;\n`;
cat += 'DELETE FROM especie_atomo;\nINSERT INTO especie_atomo (especie_codigo, posicion, simbolo, x, y) VALUES\n';
cat += catalogo.especies.flatMap((s) => s.atomos.map(([a, x, y], i) => `  (${[s.codigo, i + 1, a, x, y].map(q).join(', ')})`)).join(',\n') + ';\n';
cat += '--rollback DELETE FROM especie_atomo; DELETE FROM especie;\n';

cat += '\n--changeset adriana.laos:900-4 runOnChange:true comment:Semilla de reacciones, participantes y fotólisis\n';
cat += 'INSERT INTO reaccion (codigo, etiqueta, ea_kj_mol, factor_esterico, enlace) VALUES\n';
cat += catalogo.reacciones.map((r) => `  (${[r.codigo, r.etiqueta, r.ea, r.esterico, r.enlace].map(q).join(', ')})`).join(',\n');
cat += '\nON CONFLICT (codigo) DO UPDATE SET etiqueta = EXCLUDED.etiqueta, ea_kj_mol = EXCLUDED.ea_kj_mol, factor_esterico = EXCLUDED.factor_esterico, enlace = EXCLUDED.enlace;\n';
cat += 'DELETE FROM reaccion_participante;\nINSERT INTO reaccion_participante (reaccion_codigo, papel, posicion, especie_codigo) VALUES\n';
cat += catalogo.reacciones.flatMap((r) => [
  ...r.reactivos.map((s, i) => `  (${[r.codigo, 'reactivo', i + 1, s].map(q).join(', ')})`),
  ...r.productos.map((s, i) => `  (${[r.codigo, 'producto', i + 1, s].map(q).join(', ')})`),
]).join(',\n') + ';\n';
cat += 'INSERT INTO fotolisis (especie_codigo, enlace_kj_mol, seccion_eficaz, etiqueta, producto_1, producto_2) VALUES\n';
cat += catalogo.fotolisis.map((f) => `  (${[f.especie, f.enlace_kj, f.seccion_eficaz, f.etiqueta, f.productos[0], f.productos[1]].map(q).join(', ')})`).join(',\n');
cat += '\nON CONFLICT (especie_codigo) DO UPDATE SET enlace_kj_mol = EXCLUDED.enlace_kj_mol, seccion_eficaz = EXCLUDED.seccion_eficaz, etiqueta = EXCLUDED.etiqueta, producto_1 = EXCLUDED.producto_1, producto_2 = EXCLUDED.producto_2;\n';
cat += '--rollback DELETE FROM fotolisis; DELETE FROM reaccion_participante; DELETE FROM reaccion;\n';

cat += '\n--changeset adriana.laos:900-5 runOnChange:true comment:Semilla de presets del laboratorio libre\n';
cat += 'INSERT INTO preset (codigo, nombre, ecuacion, sobre_flecha, etiqueta, pista, parametros, pasos, orden) VALUES\n';
cat += catalogo.presets.map((p, i) => `  (${[p.codigo, p.nombre, p.ecuacion, p.sobre_flecha, p.etiqueta, p.pista].map(q).join(', ')}, ${j(p.parametros)}, ${j(p.pasos)}, ${i + 1})`).join(',\n');
cat += `\nON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre, ecuacion = EXCLUDED.ecuacion, sobre_flecha = EXCLUDED.sobre_flecha,
  etiqueta = EXCLUDED.etiqueta, pista = EXCLUDED.pista, parametros = EXCLUDED.parametros, pasos = EXCLUDED.pasos, orden = EXCLUDED.orden;\n`;
cat += 'DELETE FROM preset_carga;\nINSERT INTO preset_carga (preset_codigo, especie_codigo, cantidad) VALUES\n';
cat += catalogo.presets.flatMap((p) => Object.entries(p.carga).map(([s, n]) => `  (${[p.codigo, s, n].map(q).join(', ')})`)).join(',\n') + ';\n';
cat += '--rollback DELETE FROM preset_carga; DELETE FROM preset;\n';

/* -------------------------------- juego ------------------------------- */
let jg = header;
jg += '\n--changeset adriana.laos:901-1 runOnChange:true comment:Semilla de misiones\n';
jg += 'INSERT INTO mision (codigo, titulo, descripcion, competencia, color, orden) VALUES\n';
jg += juego.misiones.map((m) => `  (${[m.codigo, m.titulo, m.descripcion, m.competencia, m.color, m.orden].map(q).join(', ')})`).join(',\n');
jg += '\nON CONFLICT (codigo) DO UPDATE SET titulo = EXCLUDED.titulo, descripcion = EXCLUDED.descripcion, competencia = EXCLUDED.competencia, color = EXCLUDED.color, orden = EXCLUDED.orden;\n';
jg += '--rollback DELETE FROM mision;\n';

jg += '\n--changeset adriana.laos:901-2 runOnChange:true comment:Semilla de niveles, pasos, pistas y cuestionarios\n';
for (const n of juego.niveles) {
  const c = n.casilla;
  jg += `INSERT INTO nivel (codigo, mision_id, orden, titulo, resumen, objetivo, grado, xp_base, minutos_estim, casilla_simbolo, casilla_fila, casilla_columna, casilla_nota, inicio, controles, especies)
VALUES (${q(n.codigo)}, (SELECT id FROM mision WHERE codigo = ${q(n.mision)}), ${n.orden}, ${q(n.titulo)}, ${q(n.resumen)}, ${q(n.objetivo)}, ${n.grado}, ${n.xp}, ${n.minutos},
  ${q(c.simbolo)}, ${c.fila}, ${c.columna}, ${q(n.casilla_nota)}, ${j(n.inicio)}, ${arr(n.controles)}, ${arr(n.especies)})
ON CONFLICT (codigo) DO UPDATE SET mision_id = EXCLUDED.mision_id, orden = EXCLUDED.orden, titulo = EXCLUDED.titulo, resumen = EXCLUDED.resumen,
  objetivo = EXCLUDED.objetivo, grado = EXCLUDED.grado, xp_base = EXCLUDED.xp_base, minutos_estim = EXCLUDED.minutos_estim,
  casilla_simbolo = EXCLUDED.casilla_simbolo, casilla_fila = EXCLUDED.casilla_fila, casilla_columna = EXCLUDED.casilla_columna,
  casilla_nota = EXCLUDED.casilla_nota, inicio = EXCLUDED.inicio, controles = EXCLUDED.controles, especies = EXCLUDED.especies;\n`;
  n.pasos.forEach((p, i) => {
    jg += `INSERT INTO paso (nivel_id, orden, titulo, instruccion, concepto, condicion)
VALUES ((SELECT id FROM nivel WHERE codigo = ${q(n.codigo)}), ${i + 1}, ${q(p.titulo)}, ${q(p.instruccion)}, ${q(p.concepto)}, ${j(p.condicion)})
ON CONFLICT (nivel_id, orden) DO UPDATE SET titulo = EXCLUDED.titulo, instruccion = EXCLUDED.instruccion, concepto = EXCLUDED.concepto, condicion = EXCLUDED.condicion;\n`;
    p.pistas.forEach((t, k) => {
      jg += `INSERT INTO pista (paso_id, nivel_ayuda, texto, costo_xp)
VALUES ((SELECT pa.id FROM paso pa JOIN nivel nv ON nv.id = pa.nivel_id WHERE nv.codigo = ${q(n.codigo)} AND pa.orden = ${i + 1}), ${k + 1}, ${q(t)}, ${juego.costos_pista[k + 1]})
ON CONFLICT (paso_id, nivel_ayuda) DO UPDATE SET texto = EXCLUDED.texto, costo_xp = EXCLUDED.costo_xp;\n`;
    });
  });
  n.cuestionario.forEach((pr, i) => {
    jg += `INSERT INTO pregunta (nivel_id, orden, enunciado, explicacion)
VALUES ((SELECT id FROM nivel WHERE codigo = ${q(n.codigo)}), ${i + 1}, ${q(pr.enunciado)}, ${q(pr.explicacion)})
ON CONFLICT (nivel_id, orden) DO UPDATE SET enunciado = EXCLUDED.enunciado, explicacion = EXCLUDED.explicacion;\n`;
    const pid = `(SELECT pr.id FROM pregunta pr JOIN nivel nv ON nv.id = pr.nivel_id WHERE nv.codigo = ${q(n.codigo)} AND pr.orden = ${i + 1})`;
    jg += `UPDATE opcion SET es_correcta = false WHERE pregunta_id = ${pid};\n`;
    pr.opciones.forEach(([texto, ok], k) => {
      jg += `INSERT INTO opcion (pregunta_id, orden, texto, es_correcta) VALUES (${pid}, ${k + 1}, ${q(texto)}, ${q(ok)})
ON CONFLICT (pregunta_id, orden) DO UPDATE SET texto = EXCLUDED.texto, es_correcta = EXCLUDED.es_correcta;\n`;
    });
  });
}
jg += 'UPDATE nivel n SET nivel_previo_id = (SELECT p.id FROM nivel p WHERE p.orden = n.orden - 1);\n';
jg += '--rollback DELETE FROM opcion; DELETE FROM pregunta; DELETE FROM pista; DELETE FROM paso; UPDATE nivel SET nivel_previo_id = NULL; DELETE FROM nivel;\n';

jg += '\n--changeset adriana.laos:901-3 runOnChange:true comment:Semilla de insignias y glosario de Quimi\n';
jg += 'INSERT INTO insignia (codigo, nombre, descripcion, icono, tipo, umbral) VALUES\n';
jg += juego.insignias.map((b) => `  (${[b.codigo, b.nombre, b.descripcion, b.icono, b.tipo, b.umbral].map(q).join(', ')})`).join(',\n');
jg += '\nON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre, descripcion = EXCLUDED.descripcion, icono = EXCLUDED.icono, tipo = EXCLUDED.tipo, umbral = EXCLUDED.umbral;\n';
jg += 'INSERT INTO glosario (termino, definicion) VALUES\n';
jg += juego.glosario.map(([t, d]) => `  (${q(t)}, ${q(d)})`).join(',\n');
jg += '\nON CONFLICT (termino) DO UPDATE SET definicion = EXCLUDED.definicion;\n';
jg += '--rollback DELETE FROM glosario; DELETE FROM insignia;\n';

/* ---------------------------- salida ---------------------------- */
const out = (p, s) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), s); console.log(`✔ ${p}`); };
out('db/changelog/sql/900-semilla-catalogo.sql', cat);
out('db/changelog/sql/901-semilla-juego.sql', jg);
out('frontend/src/data/contenido.generated.json', JSON.stringify({ catalogo, juego }, null, 0) + '\n');
