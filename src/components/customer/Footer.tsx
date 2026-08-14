import { Instagram, MapPin, Phone, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';

interface FooterProps {
  onFeedback: () => void;
}

export function Footer({ onFeedback }: FooterProps) {
  const { lang, settings } = useApp();

  return (
    <footer className="mt-8 border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Feedback CTA */}
        <div className="text-center mb-8">
          <button
            onClick={onFeedback}
            className="btn-primary inline-flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            {t(lang, 'rateUs')}
          </button>
        </div>

        {/* Social Links */}
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm font-bold text-[#a67c2e] dark:text-[#d5ad57]">{t(lang, 'followUs')}</p>
          <div className="flex items-center gap-3">
            {settings?.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-500/10 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            )}
            {settings?.tiktok_url && (
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-500/10 transition-colors"
                aria-label="TikTok"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.24 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
                </svg>
              </a>
            )}
            {settings?.maps_url && (
              <a
                href={settings.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-500/10 transition-colors"
                aria-label="Google Maps"
              >
                <MapPin className="w-5 h-5" />
              </a>
            )}
            {settings?.phone_number && (
              <a
                href={`tel:${settings.phone_number}`}
                className="w-11 h-11 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-500/10 transition-colors"
                aria-label="Phone"
              >
                <Phone className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800/60 text-center">
          <p className="text-xs text-[#8a6a25] dark:text-[#b8964a]">
            © {new Date().getFullYear()} {lang === 'ar' ? settings?.restaurant_name_ar : settings?.restaurant_name_en} · {t(lang, 'poweredBy')}
          </p>
        </div>
      </div>
    </footer>
  );
}
