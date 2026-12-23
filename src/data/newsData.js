import { LayoutGrid, Landmark, ChartNoAxesCombined, Globe2, Gem, Cpu, Sparkles, Heart, Trophy } from 'lucide-react';

export const CATEGORIES = [
  ['all', 'All News', 'كل الأخبار', LayoutGrid],
  ['saudi', 'Saudi Arabia', 'السعودية', Landmark],
  ['economy', 'Economy', 'اقتصاد', ChartNoAxesCombined],
  ['politics', 'Politics', 'سياسة', Globe2],
  ['gold', 'Gold', 'الذهب', Gem],
  ['tech', 'Tech', 'تقنية', Cpu],
  ['ai', 'AI', 'الذكاء الاصطناعي', Sparkles],
  ['forwife', 'For My Wife', 'Romance', Heart],
  ['sports', 'Sports', 'رياضة', Trophy],
].map(([id, en, ar, Icon]) => ({ id, label: { en, ar }, Icon }));

export const UI_COPY = {
  en: {
    newsHub: 'News Hub', pageTitle: 'News Hub — My news desk', desk: 'My news desk',
    feed: 'News feed', topics: 'Topics', myTopics: 'My topics',
    latestStories: 'Latest stories', stories: 'Stories',
    readStory: 'Read story', readLess: 'Show less',
    thread: 'Thread', posts: 'posts', continueThread: 'Continue thread ({n} more)', openPost: 'Open post',
    notifications: 'Notifications', alerts: 'Alerts', clearAlerts: 'Clear all', noAlerts: 'You’re all caught up.',
    unread: 'Unread', close: 'Close', noStories: 'No recent stories in this topic.',
    updated: 'Last updated', loading: 'Loading the latest stories…', loadError: 'Could not load the news.',
    retry: 'Try again', readAtSource: 'Read at source', share: 'Share', copyLink: 'Copy source link', copied: 'Link copied',
    shareError: 'Could not copy the link.', dark: 'Dark theme', light: 'Light theme', by: 'By',
    dockHome: 'Home', dockVideo: 'Video', noVideos: 'No video stories right now.',
    updatedAgo: 'Updated {time}', noUpdates: 'No new stories since {time}', newStories: 'New stories: {n}',
    storyGone: 'This story is no longer available. Stories stay here for 72 hours.', watchAtSource: 'Watch at source',
    dockSearch: 'Search', dockSaved: 'Saved', searchHint: 'Search news or sources', clearSearch: 'Clear search',
    searchStart: 'Search the last 72 hours of news by word, topic or source.', noResults: 'No stories match your search.',
    save: 'Save', unsave: 'Remove from saved', saved: 'Saved', removed: 'Removed', saveError: 'Could not save on this device.',
    noSaved: 'No saved stories yet. Tap the bookmark on a story to keep it here.', savedNote: 'Saved stories stay on this device only.',
    topStory: 'Top story', loadMore: 'Load more ({n})', translated: 'Translated', showOriginal: 'Show original', showTranslation: 'Show translation', goldPrice: 'Gold price', perOunce: '/ oz', sarPerGram: 'SAR/g',
  },
  ar: {
    newsHub: 'مركز الأخبار', pageTitle: 'مركز الأخبار — أخباري', desk: 'أخباري',
    feed: 'الأخبار', topics: 'التصنيفات', myTopics: 'تصنيفاتي',
    latestStories: 'أحدث الأخبار', stories: 'الأخبار',
    readStory: 'قراءة الخبر', readLess: 'عرض أقل',
    thread: 'سلسلة', posts: 'منشورات', continueThread: 'متابعة السلسلة (بقية {n})', openPost: 'فتح المنشور',
    notifications: 'الإشعارات', alerts: 'تنبيهات', clearAlerts: 'مسح الكل', noAlerts: 'اطّلعت على جميع الإشعارات.',
    unread: 'غير مقروءة', close: 'إغلاق', noStories: 'لا توجد أخبار حديثة في هذا التصنيف.',
    updated: 'آخر تحديث', loading: 'جارٍ تحميل أحدث الأخبار…', loadError: 'تعذّر تحميل الأخبار.',
    retry: 'إعادة المحاولة', readAtSource: 'قراءة الخبر من المصدر', share: 'مشاركة', copyLink: 'نسخ رابط المصدر', copied: 'تم نسخ الرابط',
    shareError: 'تعذّر نسخ الرابط.', dark: 'الوضع الداكن', light: 'الوضع الفاتح', by: 'بقلم',
    dockHome: 'الرئيسية', dockVideo: 'فيديو', noVideos: 'لا توجد أخبار فيديو الآن.',
    updatedAgo: 'آخر تحديث {time}', noUpdates: 'لا أخبار جديدة منذ {time}', newStories: 'أخبار جديدة: {n}',
    storyGone: 'لم يعد هذا الخبر متاحًا. تبقى الأخبار هنا لمدة 72 ساعة.', watchAtSource: 'المشاهدة من المصدر',
    dockSearch: 'بحث', dockSaved: 'المحفوظات', searchHint: 'ابحث في الأخبار أو المصادر', clearSearch: 'مسح البحث',
    searchStart: 'ابحث في أخبار آخر 72 ساعة بكلمة أو تصنيف أو مصدر.', noResults: 'لا توجد أخبار تطابق بحثك.',
    save: 'حفظ', unsave: 'إزالة من المحفوظات', saved: 'تم الحفظ', removed: 'تمت الإزالة', saveError: 'تعذّر الحفظ على هذا الجهاز.',
    noSaved: 'لا توجد أخبار محفوظة بعد. اضغط على علامة الحفظ في أي خبر ليبقى هنا.', savedNote: 'تبقى الأخبار المحفوظة على هذا الجهاز فقط.',
    topStory: 'أبرز خبر', loadMore: 'عرض المزيد ({n})', translated: 'مترجم', showOriginal: 'عرض النص الأصلي', showTranslation: 'عرض الترجمة', goldPrice: 'سعر الذهب', perOunce: '/ أونصة', sarPerGram: 'ريال/غرام',
  },
};

export function tField(val, lang) {
  if (typeof val === 'string') return val;
  return val?.[lang] || val?.en || val?.ar || '';
}

// True when the text shown in this language is a translation of the source's words.
export function isTranslation(story, lang) {
  const original = story.lang && story.title?.[story.lang];
  return Boolean(original) && story.lang !== lang && tField(story.title, lang) !== original;
}

export function topicFor(id) {
  return CATEGORIES.find((category) => category.id === id);
}
