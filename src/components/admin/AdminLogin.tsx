import { useState } from 'react';
import { Lock, User, ArrowLeft, UtensilsCrossed, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';

interface AdminLoginProps {
  onSuccess: () => void;
  onBack: () => void;
}

export function AdminLogin({ onSuccess, onBack }: AdminLoginProps) {
  const { lang, isRtl } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      if (username === 'admin' && password === 'admin123') {
        sessionStorage.setItem('admin_authed', 'true');
        onSuccess();
      } else {
        setError(t(lang, 'loginError'));
      }
    }
    catch {
      setError(t(lang, 'loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f3eb] dark:bg-[#0b2b22] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <UtensilsCrossed className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold text-[#a67c2e] dark:text-[#d5ad57]">
            {t(lang, 'adminLogin')}
          </h1>
        </div>

        {/* Login card */}
        <form
          onSubmit={handleSubmit}
          className="card p-6 space-y-4"
        >
          {/* Username */}
          <div>
            <label className="block text-sm font-bold mb-1.5 text-[#a67c2e] dark:text-[#d5ad57]">
              {t(lang, 'username')}
            </label>
            <div className="relative">
              <User className="absolute top-1/2 -translate-y-1/2 start-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t(lang, 'enterUsername')}
                className="input-field ps-10"
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-bold mb-1.5 text-[#a67c2e] dark:text-[#d5ad57]">
              {t(lang, 'password')}
            </label>
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 start-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t(lang, 'enterPassword')}
                className="input-field ps-10"
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? t(lang, 'loggingIn') : t(lang, 'login')}
          </button>
        </form>

        {/* Back button */}
        <button
          onClick={onBack}
          className="mt-6 w-full flex items-center justify-center gap-2 text-sm font-semibold text-stone-500 dark:text-stone-400 hover:text-[#a67c2e] dark:hover:text-[#d5ad57] transition-colors"
        >
          <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          {lang === 'ar' ? 'العودة للقائمة' : 'Back to Menu'}
        </button>
      </div>
    </div>
  );
}
