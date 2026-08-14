import { useEffect, useRef } from 'react';
import * as LucideIcons from 'lucide-react';
import type { Category, Language } from '@/types';
import { t } from '@/lib/i18n';

interface CategoryNavProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  lang: Language;
}

export function CategoryNav({ categories, activeCategory, onCategoryChange, lang }: CategoryNavProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeBtn = scrollRef.current?.querySelector(`[data-cat="${activeCategory}"]`);
    if (activeBtn && scrollRef.current) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeCategory]);

  const allCategories = [{ id: 'all', name_en: 'All', name_ar: 'الكل', sort_order: 0, icon: 'Grid2x2' }, ...categories];

  return (
    <div className="sticky top-16 z-30 bg-white/80 dark:bg-stone-950/80 backdrop-blur-xl border-b border-stone-200/60 dark:border-stone-800/60">
      <div
        ref={scrollRef}
        className="max-w-5xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar"
      >
        {allCategories.map((cat) => {
          const IconComponent = (LucideIcons as Record<string, typeof LucideIcons.Grid2x2>)[cat.icon] || LucideIcons.Grid2x2;
          const name = cat.id === 'all' ? t(lang, 'all') : lang === 'ar' ? cat.name_ar : cat.name_en;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              data-cat={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'text-white shadow-md'
                  : 'bg-stone-100 dark:bg-stone-800 text-[#a67c2e] dark:text-[#d5ad57] hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
              style={isActive ? { backgroundColor: 'var(--color-primary)' } : {}}
            >
              <IconComponent className="w-4 h-4" />
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
