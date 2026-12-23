import { readFile } from 'node:fs/promises';
import { CATEGORIES } from '../src/data/newsData.js';
import { checkFeed } from '../src/lib/feed.js';

const [feedPath = 'public/news.json'] = process.argv.slice(2);
const categories = CATEGORIES.map(({ id }) => id).filter((id) => id !== 'all');

let feed;
try {
  feed = JSON.parse(await readFile(feedPath, 'utf8'));
} catch (error) {
  console.log(`::error::${feedPath} cannot be read: ${error.message}`);
  process.exit(1);
}

const { errors, warnings } = checkFeed(feed, categories);
// GitHub shows ::warning:: and ::error:: lines on the run's summary page.
for (const warning of warnings) console.log(`::warning::${warning}`);
for (const error of errors) console.log(`::error::${error}`);
console.log(`Checked ${feed?.stories?.length ?? 0} stories: ${errors.length} errors, ${warnings.length} warnings.`);
if (errors.length) process.exit(1);
