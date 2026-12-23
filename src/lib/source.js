import { tField } from '../data/newsData.js';

// Up to two initials: @TechCrunch → TC, @AlArabiya_Brk → AA, @zzpsr → ZZ.
export function monogramOf(name) {
  const words = name.replace(/^@/, '').replace(/(\p{Ll})(?=\p{Lu})/gu, '$1 ').split(/[\s_]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '').slice(0, 2);
  return letters.toUpperCase() || '?';
}

export function getSourceStyle(source) {
  const name = tField(source?.name, 'en').trim();
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return { monogram: monogramOf(name), bg: `hsl(${hash} 45% 32%)` };
}
