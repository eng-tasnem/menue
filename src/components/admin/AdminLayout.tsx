import { type ReactNode } from 'react';
import { LayoutDashboard, UtensilsCrossed, QrCode, BarChart3, Settings, ArrowLeft, LogOut } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';

export type AdminTab = 'analytics' | 'menu' | 'qr' | 'settings';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onBack: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminLayout({ activeTab, onTabChange, onBack, onLogout, children }: AdminLayoutProps) {
  const { lang, isRtl } = useApp();

  const tabs: { id: AdminTab; icon: typeof BarChart3; label: string }[] = [
    { id: 'analytics', icon: BarChart3, label: t(lang, 'analytics') },
    { id: 'menu', icon: UtensilsCrossed, label: t(lang, 'menuManagement') },
    { id: 'qr', icon: QrCode, label: t(lang, 'qrGenerator') },
    { id: 'settings', icon: Settings, label: t(lang, 'settings') },
  ];

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-stone-950/80 backdrop-blur-xl border-b border-stone-200/60 dark:border-stone-800/60">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <ArrowLeft className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
            <div className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
              <h1 className="font-bold text-base">{t(lang, 'dashboard')}</h1>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <LogOut className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            {t(lang, 'logout')}
          </button>
        </div>
      </header>

      {/* Tab nav - sticky below header */}
      <div className="sticky top-16 z-30 bg-white/80 dark:bg-stone-950/80 backdrop-blur-xl border-b border-stone-200/60 dark:border-stone-800/60">
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto no-scrollbar">
          {tabs.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                activeTab === id
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
              }`}
              style={activeTab === id ? { borderColor: 'var(--color-primary)', color: 'var(--color-primary)' } : {}}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
