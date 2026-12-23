# News Hub

A bilingual (English and Arabic) news reader, mostly opened on phones. It is a static
Vite and React site. Every push to `main` deploys to GitHub Pages.

- `npm run dev` starts the site, `npm test` runs the tests, `npm run build` builds it.
- `public/news.json` is the feed. The site reads it in the browser.

## Writing a news briefing

A briefing updates `public/news.json` and nothing else. Briefings go out every day at
9 AM, 1 PM, 4 PM and 8 PM Riyadh time, weekends included.

### Steps

1. Start from the latest `main`.
2. Run `npm ci`, then `npm run feed:prune`. It removes stories and alerts older than 72 hours. Do this in every briefing, not only the first of the day.
3. Add the new stories and alerts, newest first, and set `lastUpdated`.
4. Go through the stories already in the file. Add any missing translation or video, starting with the newest.
5. Run `npm run check:feed`. Fix every error, and every warning you can. A deploy stops on errors.
6. Commit to `main` as `News feed: 8 PM briefing (2026-12-23)`.

If there is nothing new, still update `lastUpdated` and commit, so readers know the feed is running.

### Story format

```json
{
  "id": "s-2135778711819739393",
  "category": "gold",
  "lang": "ar",
  "title": {
    "ar": "هل يهبط الذهب إلى مستوى 3300 دولار للأونصة؟",
    "en": "Will gold fall to $3,300 an ounce?"
  },
  "source": { "name": "@CNBCArabia", "url": "https://x.com/CNBCArabia/status/2135778711819739393" },
  "author": "@CNBCArabia",
  "publishedAt": "2026-12-23T16:45:00.000Z",
  "image": "https://pbs.twimg.com/media/HaO75NtaAAETEaj.jpg",
  "video": "https://video.twimg.com/amplify_video/2135756997106778112/vid/avc1/720x1280/mS1Ix5aUDjmvIjLo.mp4",
  "isPopular": false,
  "trending": false,
  "likes": 120,
  "commentsCount": 4,
  "views": 56000
}
```

- `id`: `s-` and the post's number for a post on X. Never reuse or change an id.
- `category`: `saudi`, `economy`, `politics`, `gold`, `tech`, `ai`, `forwife` or `sports`.
- `title`: the full text of a post, or the headline of an article.
- `summary` and `paragraphs`: only for text that is not already in `title`, with the same languages as `title`. Leave them out for a post on X.
- `alerts` have `id` (`a-` and the post's number), `lang`, `title` and `publishedAt`.

### Original text and translation

Readers see the original wording and a translation, and the site marks the translation.

- `lang` is the language the source wrote in: `en`, `ar`, or another code such as `zh`.
- The text under that language is the source's own words. Copy it exactly: do not correct, shorten or summarise it.
- Always fill in both `en` and `ar`. Translate whichever is not the original. For any other language, keep the original under its own code and translate into both.
- Never copy the original into the other language's field. If a translation is missing, leave that field out.
- Translate the meaning in plain news language. Add nothing, and leave nothing out.
- Keep numbers, prices, dates, links, @names and #hashtags exactly as they are.
- Gold price stories link to `https://www.kitco.com/charts/gold`, and the site reads the price from `title.en`. Keep that text in this pattern, and translate it into `title.ar`:
  `Gold (Kitco live, 23 Dec 7:47 PM AST): $3,587.30/oz (−$11.20 / −0.31%) · 13,452.38 SAR/oz · 432.49 SAR/g (converted at 3.75 peg)`

### Videos

- When a post contains a video, `video` is required. Use the direct `https://video.twimg.com/….mp4` address with the highest quality offered.
- An `image` address with `video_thumb` or `amplify_video` in it means the post is a video.
- Check this in every briefing, the 9 AM one included.
- If no file can be found, leave `video` out. Never guess an address.
