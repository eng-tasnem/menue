import { Plus, Star, Flame, Leaf, WheatOff } from 'lucide-react';
import type { MenuItem, Language, BadgeType } from '@/types';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';

interface ItemCardProps {
  item: MenuItem;
  onClick: () => void;
}

const badgeIcons: Record<BadgeType, typeof Star> = {
  best_seller: Star,
  spicy: Flame,
  vegetarian: Leaf,
  gluten_free: WheatOff,
};

const badgeColors: Record<BadgeType, string> = {
  best_seller: 'bg-amber-500 text-white',
  spicy: 'bg-red-500 text-white',
  vegetarian: 'bg-green-500 text-white',
  gluten_free: 'bg-blue-500 text-white',
};

export function ItemCard({ item, onClick }: ItemCardProps) {
  const { lang, settings } = useApp();
  const name = lang === 'ar' ? item.name_ar : item.name_en;
  const desc = lang === 'ar' ? item.description_ar : item.description_en;
  const hasModifiers = item.modifiers && item.modifiers.length > 0;

  return (
    <button
      onClick={onClick}
      disabled={!item.is_available}
      className="card overflow-hidden text-start group transition-all hover:shadow-md disabled:opacity-60"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-stone-800">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400">
            <span className="text-3xl">🍽️</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 start-2.5 flex flex-col gap-1.5">
          {item.badges?.map((badge) => {
            const Icon = badgeIcons[badge as BadgeType];
            if (!Icon) return null;
            return (
              <div
                key={badge}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold shadow-sm ${badgeColors[badge as BadgeType]}`}
              >
                <Icon className="w-2.5 h-2.5" />
                {t(lang, badge as BadgeType)}
              </div>
            );
          })}
        </div>

        {/* Sold out overlay */}
        {!item.is_available && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-full bg-white/90 text-[#a67c2e] text-xs font-bold">
              {t(lang, 'soldOut')}
            </span>
          </div>
        )}

        {/* Add button */}
        {item.is_available && (
          <div
            className="absolute bottom-2.5 end-2.5 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Plus className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm leading-tight text-[#a67c2e] dark:text-[#d5ad57]">{name}</h3>
          {item.calories != null && (
            <span className="text-[11px] text-stone-400 shrink-0 mt-0.5">
              {item.calories} {t(lang, 'calories')}
            </span>
          )}
        </div>
        <p className="text-xs text-[#8a6a25] dark:text-[#b8964a] mt-1 line-clamp-2 leading-relaxed">
          {desc}
        </p>
        <div className="flex items-center justify-between mt-2.5">
          <span className="font-bold text-base" style={{ color: 'var(--color-primary)' }}>
            {item.price.toFixed(2)} {settings?.currency || 'SAR'}
          </span>
          {hasModifiers && (
            <span className="text-[11px] text-stone-400 font-medium">
              {t(lang, 'customize')}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
