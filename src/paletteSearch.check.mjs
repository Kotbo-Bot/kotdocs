import assert from 'node:assert/strict';
import { fuzzyScore, normalize, score } from './paletteSearch.mjs';

const item = (label, sublabel) => ({ label, sublabel });
assert.equal(normalize(' Économie '), 'economie');
assert.ok(score(item('Sanctions'), 'sanc') > score(item('Croissance'), 'sanc'), 'début de mot avant milieu de mot');
assert.ok(score(item('Anti-raid'), 'anti raid') > 0);
assert.ok(score(item('Tickets', 'Page · Équipe'), 'equipe') > 0);
assert.equal(score(item('Tickets'), 'tickets zzz'), 0);
assert.ok(fuzzyScore(item('Sanctions'), 'sactions') > 0, 'faute de frappe tolérée');
assert.equal(fuzzyScore(item('Sanctions'), 'giveaway'), 0);
console.log('paletteSearch : ok');
