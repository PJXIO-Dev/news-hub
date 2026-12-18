// Demo thread merged into the feed so the Thread badge and reader timeline
// are visible on the live site. Retire it once the real feed emits threads.
const AUTHOR = { name: 'News Hub Demo', handle: '@NewsHubDemo' };
const STATUS = 'https://x.com/NewsHubDemo/status';

export const THREAD_FIXTURE = {
  id: 'fixture-thread-demo',
  category: 'tech',
  title: {
    en: 'A closer look at how threaded posts now read in News Hub',
    ar: 'نظرة أقرب إلى طريقة عرض المنشورات المتسلسلة في مركز الأخبار',
  },
  summary: {
    en: 'The feed now keeps a whole X conversation together. This four-post sample shows the Thread badge, the reader timeline and the quote card.',
    ar: 'يجمع الخلاصة الآن محادثة X كاملة في خبر واحد. تعرض هذه السلسلة التجريبية المكوّنة من أربعة منشورات شارة السلسلة والخط الزمني في القارئ وبطاقة الاقتباس.',
  },
  source: { name: '@NewsHubDemo', url: `${STATUS}/1` },
  author: AUTHOR.name,
  publishedAt: '2026-12-18T16:00:00.000Z',
  isPopular: false,
  trending: false,
  likes: 0,
  commentsCount: 0,
  views: 0,
  paragraphs: null,
  comments: [],
  thread: {
    rootId: 'fixture-thread-demo',
    parts: [
      {
        id: 'fixture-thread-demo-1',
        url: `${STATUS}/1`,
        author: AUTHOR,
        publishedAt: '2026-12-18T16:00:00.000Z',
        text: {
          en: 'News Hub now renders an X thread as one continuous story, so a multi-post conversation reads from the first post to the last.',
          ar: 'يعرض «مركز الأخبار» الآن سلسلة منشورات X كخبر واحد متصل، لتُقرأ المحادثة المتعددة المنشورات من أول منشور إلى آخره.',
        },
      },
      {
        id: 'fixture-thread-demo-2',
        url: `${STATUS}/2`,
        author: AUTHOR,
        publishedAt: '2026-12-18T16:01:00.000Z',
        text: {
          en: 'Each post keeps its author, timestamp and a direct link to X, and the reader follows the conversation in the order it was written.',
          ar: 'يحتفظ كل منشور باسم كاتبه ووقت نشره ورابط مباشر إلى X، ويتابع القارئ المحادثة بالترتيب الذي كُتبت به.',
        },
      },
      {
        id: 'fixture-thread-demo-3',
        url: `${STATUS}/3`,
        author: AUTHOR,
        publishedAt: '2026-12-18T16:02:00.000Z',
        text: {
          en: 'Quoted posts appear as a quote card, and photos or videos stay attached to the exact post they came with.',
          ar: 'تظهر المنشورات المقتبسة في بطاقة اقتباس، وتبقى الصور ومقاطع الفيديو مرتبطة بالمنشور الذي وردت فيه.',
        },
        quote: {
          author: AUTHOR,
          url: `${STATUS}/1`,
          text: {
            en: 'Threads stay fresh while their newest post is still recent.',
            ar: 'تبقى السلسلة حديثة ما دام أحدث منشور فيها قريبًا.',
          },
        },
      },
      {
        id: 'fixture-thread-demo-4',
        url: `${STATUS}/4`,
        author: AUTHOR,
        publishedAt: '2026-12-18T16:03:00.000Z',
        text: {
          en: 'Long conversations fold after the first three posts behind a Continue thread button, while the Thread badge on the feed card shows how many posts the story contains.',
          ar: 'تُطوى المحادثات الطويلة بعد أول ثلاثة منشورات خلف زر لمتابعة بقية السلسلة، بينما تُظهر شارة «سلسلة» على بطاقة الخبر عدد منشورات الخبر.',
        },
      },
    ],
  },
};
