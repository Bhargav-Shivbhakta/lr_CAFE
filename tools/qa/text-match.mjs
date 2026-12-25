// Shared text matching for the checks. Import what you need:
//   import { low, words, wb, wbLoose } from './text-match.mjs';
//
// low(s)            lower case, accents and ® removed, apostrophes dropped ("Café" → "cafe", "Sam’s" → "sams")
// words(s)          low(s) split into plain words
// wb(text, k)       is k a whole word in text? plurals count ("cookie" matches "cookies").
//                   "tea" is NOT in "steak", "ham" is NOT in "hammerhead", "cake" is NOT in "pancake".
// wbLoose(text, k)  like wb, but a word of 5+ letters may also start a longer word
//                   ("cheese" in "cheeseburger", "lemon" in "lemonade"); short words stay whole.
//
// text should already be lower case (pass it through low() or words().join(' ')).

const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const low = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/®/g, '').replace(/['’]/g, '');
export const words = (s) => low(s).split(/[^a-z]+/).filter(Boolean);
export const wb = (text, k) => new RegExp(`(^|[^a-z])${esc(k)}(e?s)?([^a-z]|$)`).test(text);
export const wbLoose = (text, k) => wb(text, k) || (k.length >= 5 && new RegExp(`(^|[^a-z])${esc(k)}`).test(text));
