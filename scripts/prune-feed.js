import { readFile, writeFile } from 'node:fs/promises';
import { pruneFeed } from '../src/lib/feed.js';

const [feedPath = 'public/news.json'] = process.argv.slice(2);
const feed = JSON.parse(await readFile(feedPath, 'utf8'));
const pruned = pruneFeed(feed, Date.now());
const removed = (key) => (feed[key]?.length || 0) - (pruned[key]?.length || 0);

if (removed('stories') || removed('alerts')) await writeFile(feedPath, JSON.stringify(pruned, null, 2));
console.log(`Removed ${removed('stories')} stories and ${removed('alerts')} alerts older than 72 hours; ${pruned.stories.length} stories left.`);
