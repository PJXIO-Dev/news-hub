import { tField, topicFor } from '../data/newsData.js';
import { withoutLinks } from './links.js';

// One spelling for text that readers type in several ways: case, accents and Arabic
// vowel marks, the forms of alef, hamza, ya and ta marbuta, and Arabic digits.
export function foldText(text) {
  return text.normalize('NFKD')
    .replace(/[\p{M}\u0640]/gu, '')
    .replace(/ٱ/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .toLowerCase();
}

const bothLanguages = (field) => [tField(field, 'en'), tField(field, 'ar')];

function searchText(story) {
  return foldText([
    ...bothLanguages(story.title), ...bothLanguages(story.summary),
    ...(story.thread?.parts || []).flatMap((part) => bothLanguages(part.text)),
    ...bothLanguages(topicFor(story.category)?.label), ...bothLanguages(story.source?.name), ...bothLanguages(story.author),
  ].map(withoutLinks).join('\n'));
}

// Stories that contain every word of the query, in any order.
export function searchStories(stories, query) {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return stories.filter((story) => {
    const text = searchText(story);
    return words.every((word) => text.includes(word));
  });
}
