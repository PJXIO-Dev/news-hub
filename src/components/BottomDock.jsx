import React from 'react';
import { Bookmark, Home, Newspaper, PlaySquare } from 'lucide-react';

export default function BottomDock({ activeTab, savedCount, copy, onChangeTab }) {
  const items = [
    { id: 'home', label: copy.dockHome, Icon: Home },
    { id: 'news', label: copy.dockNews, Icon: Newspaper },
    { id: 'video', label: copy.dockVideo, Icon: PlaySquare },
    { id: 'saved', label: copy.dockSaved, Icon: Bookmark, badge: savedCount },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <nav
        aria-label="News Hub Navigation"
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 backdrop-blur-xl shadow-dock dark:bg-[#171d1b]/90 dark:border dark:border-white/[0.08]"
      >
        {items.map(({ id, label, Icon, badge }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              title={label}
              aria-label={label}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                isActive
                  ? 'mint-active-glow text-ink dark:text-white'
                  : 'text-muted hover:bg-black/[0.04] hover:text-ink dark:text-[#8d9a94] dark:hover:bg-white/[0.07] dark:hover:text-white'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.2 : 1.75} />
              {badge > 0 && (
                <span className="absolute end-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ink px-1 text-[9.5px] font-semibold tabular-nums text-white dark:bg-[#f2f6f3] dark:text-[#111315]">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
