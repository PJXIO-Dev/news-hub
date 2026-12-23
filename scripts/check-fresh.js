import { readFile } from 'node:fs/promises';
import { isStale } from '../src/lib/feed.js';

const { lastUpdated } = JSON.parse(await readFile('public/news.json', 'utf8'));
if (isStale(lastUpdated, Date.now())) {
  console.log(`::error::No news briefing since ${lastUpdated}. Check the schedule and the last run of the briefing agent in Cursor.`);
  process.exit(1);
}
console.log(`The feed is up to date: last briefing ${lastUpdated}.`);
