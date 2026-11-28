// Classement de la palette, repris de apps/dashboard/src/lib/utils/paletteSearch.ts (dépôt Kotbo).
// Vérification : bun src/paletteSearch.check.mjs

/** @param {string} value */
export const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();

/** @param {string} value */
const splitWords = (value) => value.split(/[\s›>/'’(),.:;&-]+/).filter(Boolean);

/** @typedef {{ label: string, sublabel?: string }} Item */

/** @param {Item} item @param {string} label @param {string[]} words @param {string} token */
function tokenScore(item, label, words, token) {
  if (label.startsWith(token)) return 100;
  if (words.some((word) => word.startsWith(token))) return 80;
  if (label.includes(token)) return 40;
  if (normalize(item.sublabel ?? '').includes(token)) return 20;
  return 0;
}

/** Début de mot avant milieu de mot ; plusieurs mots doivent tous trouver leur place. @param {Item} item @param {string} q */
export function score(item, q) {
  const label = normalize(item.label);
  const words = splitWords(label);
  const whole = tokenScore(item, label, words, q);
  const tokens = q.split(/\s+/).filter(Boolean);
  if (whole > 0 || tokens.length < 2) return whole;
  const parts = tokens.map((token) => tokenScore(item, label, words, token));
  return parts.includes(0) ? 0 : Math.round(parts.reduce((a, b) => a + b) / parts.length);
}

/** @param {string} a @param {string} b */
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

/** Seconde chance : une faute tolérée, deux au-delà de 6 lettres. @param {Item} item @param {string} q */
export function fuzzyScore(item, q) {
  if (q.length < 3) return 0;
  const compact = q.replace(/[\s-]+/g, '');
  const words = splitWords(normalize(item.label));
  const candidates = [...words.map((word) => word.slice(0, q.length)), words.join('').slice(0, compact.length)];
  const best = Math.min(...candidates.map((word) => editDistance(compact, word)));
  return best <= (q.length >= 6 ? 2 : 1) ? 10 - best : 0;
}
