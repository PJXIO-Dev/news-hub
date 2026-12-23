import React from 'react';
import { Bookmark, Home, PlaySquare, Search } from 'lucide-react';

export default function BottomDock({ activeTab, copy, onChangeTab }) {
  const items = [
    { id: 'home', label: copy.dockHome, Icon: Home },
    { id: 'video', label: copy.dockVideo, Icon: PlaySquare },
    { id: 'search', label: copy.dockSearch, Icon: Search },
    { id: 'saved', label: copy.dockSaved, Icon: Bookmark },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <nav
        aria-label="News Hub Navigation"
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 backdrop-blur-xl shadow-dock dark:bg-[#1b1815]/90 dark:border dark:border-white/[0.08]"
      >
        {items.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              title={label}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                isActive
                  ? 'dock-active'
                  : 'text-muted hover:bg-black/[0.04] hover:text-ink dark:text-[#9a9186] dark:hover:bg-white/[0.07] dark:hover:text-white'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.1 : 1.75} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
