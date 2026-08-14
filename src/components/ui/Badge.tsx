import { Star, Flame, Leaf, WheatOff } from 'lucide-react';
import type { BadgeType, Language } from '@/types';
import { t } from '@/lib/i18n';

const badgeConfig: Record<BadgeType, { icon: typeof Star; color: string; bg: string }> = {
  best_seller: { icon: Star, color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/15' },
  spicy: { icon: Flame, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-500/15' },
  vegetarian: { icon: Leaf, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-500/15' },
  gluten_free: { icon: WheatOff, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-500/15' },
};

export function Badge({ type, lang }: { type: BadgeType; lang: Language }) {
  const config = badgeConfig[type];
  if (!config) return null;
  const Icon = config.icon;
  return (
    <span className={`badge ${config.bg} ${config.color}`}>
      <Icon className="w-3 h-3" />
      {t(lang, type)}
    </span>
  );
}

export function getBadgeLabel(type: BadgeType, lang: Language): string {
  return t(lang, type);
}
