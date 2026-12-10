import { LayoutGrid, Landmark, ChartNoAxesCombined, Globe2, Gem, Cpu, Sparkles, Heart, Trophy } from 'lucide-react';

export const CATEGORIES = [
  ['all', 'All News', 'كل الأخبار', LayoutGrid],
  ['saudi', 'Saudi Arabia', 'السعودية', Landmark],
  ['economy', 'Economy', 'اقتصاد', ChartNoAxesCombined],
  ['politics', 'Politics', 'سياسة', Globe2],
  ['gold', 'Gold', 'الذهب', Gem],
  ['tech', 'Tech', 'تقنية', Cpu],
  ['ai', 'AI', 'الذكاء الاصطناعي', Sparkles],
  ['forwife', 'For My Wife', 'لزوجتي', Heart],
  ['sports', 'Sports', 'رياضة', Trophy],
].map(([id, en, ar, Icon]) => ({ id, label: { en, ar }, Icon }));

export const UI_COPY = {
  en: {
    newsHub: 'News Hub', pageTitle: 'News Hub — My news desk', desk: 'My news desk',
    feed: 'News feed', topics: 'Topics', myTopics: 'My topics',
    popularNews: 'Trending news', latestStories: 'Latest stories', stories: 'Stories',
    previous: 'Previous story', next: 'Next story', readStory: 'Read story',
    notifications: 'Notifications', alerts: 'Alerts', clearAlerts: 'Clear all', noAlerts: 'You’re all caught up.',
    unread: 'Unread', close: 'Close', noStories: 'No recent stories in this topic.',
    updated: 'Last updated', loading: 'Loading the latest stories…', loadError: 'Could not load the news.',
    retry: 'Try again', readAtSource: 'Read at source', share: 'Share', copied: 'Headline copied',
    shareError: 'Could not share this story.', dark: 'Dark theme', light: 'Light theme', by: 'By',
    dockHome: 'Home', dockNews: 'News', dockVideo: 'Video', dockSaved: 'Saved',
    save: 'Save', saved: 'Saved', noSaved: 'No saved stories yet.', noVideos: 'No video stories right now.',
  },
  ar: {
    newsHub: 'مركز الأخبار', pageTitle: 'مركز الأخبار — أخباري', desk: 'أخباري',
    feed: 'الأخبار', topics: 'التصنيفات', myTopics: 'تصنيفاتي',
    popularNews: 'الأخبار الرائجة', latestStories: 'أحدث الأخبار', stories: 'الأخبار',
    previous: 'الخبر السابق', next: 'الخبر التالي', readStory: 'قراءة الخبر',
    notifications: 'الإشعارات', alerts: 'تنبيهات', clearAlerts: 'مسح الكل', noAlerts: 'اطّلعت على جميع الإشعارات.',
    unread: 'غير مقروءة', close: 'إغلاق', noStories: 'لا توجد أخبار حديثة في هذا التصنيف.',
    updated: 'آخر تحديث', loading: 'جارٍ تحميل أحدث الأخبار…', loadError: 'تعذّر تحميل الأخبار.',
    retry: 'إعادة المحاولة', readAtSource: 'قراءة الخبر من المصدر', share: 'مشاركة', copied: 'تم نسخ عنوان الخبر',
    shareError: 'تعذّرت مشاركة الخبر.', dark: 'الوضع الداكن', light: 'الوضع الفاتح', by: 'بقلم',
    dockHome: 'الرئيسية', dockNews: 'الأخبار', dockVideo: 'فيديو', dockSaved: 'المحفوظات',
    save: 'حفظ', saved: 'محفوظ', noSaved: 'لا توجد أخبار محفوظة بعد.', noVideos: 'لا توجد أخبار فيديو الآن.',
  },
};

export function tField(val, lang) {
  if (typeof val === 'string') return val;
  return val?.[lang] || val?.en || val?.ar || '';
}

export function topicFor(id) {
  return CATEGORIES.find((category) => category.id === id);
}
