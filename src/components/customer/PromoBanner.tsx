import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';

export function PromoBanner() {
  const { lang, settings } = useApp();
  const [dismissed, setDismissed] = useState(false);

  if (!settings?.promo_enabled || dismissed) return null;

  const promoText = lang === 'ar' ? settings.promo_text_ar : settings.promo_text_en;

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(90deg, var(--color-primary), ${settings.primary_color}dd)`,
      }}
    >
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-white shrink-0" />
        <p className="text-sm font-medium text-white text-center truncate">{promoText}</p>
        <button
          onClick={() => setDismissed(true)}
          className="absolute end-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/20 transition-colors"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
