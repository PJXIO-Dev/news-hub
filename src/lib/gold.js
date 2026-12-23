// Gold prices arrive as ordinary stories that all link to Kitco's live chart.
const CHART = /^https:\/\/www\.kitco\.com\/charts\/gold\/?$/i;

const number = (text) => Number(text.replace(/,/g, ''));
const signed = (sign, text) => (/[-−]|down/i.test(sign) ? -number(text) : number(text));

// Reads "$3,587.30/oz (−$11.20 / −0.31%) · … · 432.49 SAR/g" and
// "$3,781.20 an ounce, up $22.90 (+0.61%)". Returns null for anything else.
export function parseGold(story) {
  if (!CHART.test(story?.source?.url || '')) return null;
  const text = typeof story.title === 'string' ? story.title : story.title?.en || '';
  const price = /\$([\d,]+(?:\.\d+)?)(?:\/oz| an ounce)/.exec(text);
  const change = /([+−-]|up |down )\$([\d,]+(?:\.\d+)?)/i.exec(text);
  const percent = /([+−-])([\d.]+)%/.exec(text);
  if (!price || !change || !percent) return null;
  const gram = /([\d,]+(?:\.\d+)?) SAR\/g\b/.exec(text);
  return {
    story,
    price: number(price[1]),
    change: signed(change[1], change[2]),
    percent: signed(percent[1], percent[2]),
    sarPerGram: gram ? number(gram[1]) : null,
  };
}

// The newest price for the tile, and the feed without the price posts it replaces.
export function splitGold(stories) {
  let gold = null;
  const news = stories.filter((story) => {
    const quote = parseGold(story);
    if (!quote) return true;
    if (!gold || Date.parse(story.publishedAt) > Date.parse(gold.story.publishedAt)) gold = quote;
    return false;
  });
  return { gold, news };
}
