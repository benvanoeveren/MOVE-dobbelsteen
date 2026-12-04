#!/usr/bin/env node
/**
 * Controleert de oefeningenbibliotheek op fouten voordat je bouwt.
 *     node tools/check-exercises.js
 * Controleert: unieke id's, verplichte velden, geldige categorie/type/modi,
 * en of beschrijvingen geen vaste aantallen of tijden noemen (die komen van de dobbelsteen).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const file = path.join(__dirname, '..', 'src', 'js', 'data', 'exercises.js');
const sandbox = {};
sandbox.window = sandbox; // zoals in de browser: window-eigenschappen zijn globaal
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox);
const M = sandbox.MOVEHUB;

const errors = [];
const warnings = [];
const ids = new Set();
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FIXED_AMOUNT_RE = /\b\d+\s*(x|keer|seconden|sec|herhalingen)\b/i;

M.EXERCISES.forEach((e, i) => {
  const where = `#${i + 1} (${e.id || 'zonder id'})`;
  ['id', 'title', 'category', 'type', 'modes', 'desc'].forEach((k) => {
    if (e[k] === undefined || e[k] === '') errors.push(`${where}: veld '${k}' ontbreekt`);
  });
  if (e.id && !ID_RE.test(e.id)) errors.push(`${where}: id alleen kleine letters, cijfers en koppeltekens`);
  if (e.id && e.id.startsWith('eigen-')) errors.push(`${where}: 'eigen-' is gereserveerd voor eigen oefeningen`);
  if (ids.has(e.id)) errors.push(`${where}: dubbele id`);
  ids.add(e.id);
  if (!M.CATEGORIES.includes(e.category)) errors.push(`${where}: onbekende categorie '${e.category}'`);
  if (!['reps', 'time'].includes(e.type)) errors.push(`${where}: type moet 'reps' of 'time' zijn`);
  if (!Array.isArray(e.modes) || !e.modes.length || e.modes.some((m) => !M.MODES[m])) errors.push(`${where}: ongeldige modes`);
  if (e.perSide && e.type !== 'reps') errors.push(`${where}: perSide alleen bij 'reps'`);
  if (e.defaultOff && e.defaultOff.some((m) => !e.modes.includes(m))) errors.push(`${where}: defaultOff bevat een modus die niet in modes staat`);
  if (e.desc && FIXED_AMOUNT_RE.test(e.desc)) warnings.push(`${where}: uitleg noemt een vast aantal/tijd`);
  if (e.desc && e.desc.length > 240) warnings.push(`${where}: uitleg langer dan 240 tekens`);
});

M.CATEGORIES.forEach((c) => { if (!M.CATEGORY_META[c]) errors.push(`categorie '${c}' mist icoon/kleur in CATEGORY_META`); });
const count = (mode) => M.EXERCISES.filter((e) => e.modes.includes(mode)).length;
console.log(`Oefeningen: ${M.EXERCISES.length} (kantoor ${count('kantoor')}, thuis ${count('thuis')})`);
M.CATEGORIES.forEach((c) => {
  const n = M.EXERCISES.filter((e) => e.category === c).length;
  console.log(`  ${c.padEnd(22)} ${n}`);
  if (!n) warnings.push(`categorie '${c}' is leeg`);
});
warnings.forEach((w) => console.log('LET OP  ' + w));
errors.forEach((e) => console.log('FOUT    ' + e));
if (errors.length) process.exit(1);
console.log('OK');
