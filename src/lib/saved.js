import { usableEntries } from './feed.js';

// Saved stories are full copies, because the feed drops a story after 72 hours.
// Reads what is on the device; damaged entries are left out.
export function parseSaved(text) {
  try {
    return usableEntries(JSON.parse(text)).filter((story) => Number.isFinite(story.savedAt));
  } catch {
    return [];
  }
}

// Adds the story in front, or removes it when it is already saved.
export function toggleSaved(saved, story, now) {
  return saved.some(({ id }) => id === story.id)
    ? saved.filter(({ id }) => id !== story.id)
    : [{ ...story, savedAt: now }, ...saved];
}
