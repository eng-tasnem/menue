import { useState } from 'react';
import { Save, Check, Lock, KeyRound } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { Toggle } from '@/components/ui/Toggle';
import type { Settings as SettingsType } from '@/types';

export function SettingsPanel() {
  const { lang, settings, loadSettings } = useApp();
  const [form, setForm] = useState<SettingsType | null>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!form) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-stone-400">Loading...</p>
      </div>
    );
  }

  // Keep form synced when settings load
  if (settings && form.id !== settings.id) {
    setForm(settings);
  }

  const update = (key: keyof SettingsType, value: string | number | boolean) => {
    setForm((prev) => prev ? { ...prev, [key]: value } : prev);
    setSaved(false);
  };

  const handleSave = async () => {
    if (saving || !form) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('settings')
        .update({
          restaurant_name_en: form.restaurant_name_en,
          restaurant_name_ar: form.restaurant_name_ar,
          tagline_en: form.tagline_en,
          tagline_ar: form.tagline_ar,
          tax_rate: form.tax_rate,
          service_fee: form.service_fee,
          currency: form.currency,
          whatsapp_number: form.whatsapp_number,
          phone_number: form.phone_number,
          instagram_url: form.instagram_url,
          tiktok_url: form.tiktok_url,
          maps_url: form.maps_url,
          promo_enabled: form.promo_enabled,
          promo_text_en: form.promo_text_en,
          promo_text_ar: form.promo_text_ar,
          primary_color: form.primary_color,
        })
        .eq('id', 1);

      if (error) throw error;
      await loadSettings();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Settings save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Restaurant Info */}
      <div className="card p-5">
        <h3 className="font-bold mb-4">{t(lang, 'settings')}</h3>
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'restaurantName')}</label>
              <input
                type="text"
                value={form.restaurant_name_en}
                onChange={(e) => update('restaurant_name_en', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'restaurantNameAr')}</label>
              <input
                type="text"
                value={form.restaurant_name_ar}
                onChange={(e) => update('restaurant_name_ar', e.target.value)}
                className="input-field"
                dir="rtl"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'tagline')}</label>
              <input
                type="text"
                value={form.tagline_en}
                onChange={(e) => update('tagline_en', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'taglineAr')}</label>
              <input
                type="text"
                value={form.tagline_ar}
                onChange={(e) => update('tagline_ar', e.target.value)}
                className="input-field"
                dir="rtl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="card p-5">
        <h3 className="font-bold mb-4">{t(lang, 'tax')}</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'taxRate')}</label>
            <input
              type="number"
              step="0.01"
              value={form.tax_rate}
              onChange={(e) => update('tax_rate', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'serviceFeeLabel')}</label>
            <input
              type="number"
              step="0.01"
              value={form.service_fee}
              onChange={(e) => update('service_fee', parseFloat(e.target.value) || 0)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'currencyLabel')}</label>
            <input
              type="text"
              value={form.currency}
              onChange={(e) => update('currency', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="card p-5">
        <h3 className="font-bold mb-4">{t(lang, 'phone')}</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'whatsappNumber')}</label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) => update('whatsapp_number', e.target.value)}
              className="input-field"
              placeholder="966500000000"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'phoneNumber')}</label>
            <input
              type="text"
              value={form.phone_number}
              onChange={(e) => update('phone_number', e.target.value)}
              className="input-field"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'instagramUrl')}</label>
              <input
                type="text"
                value={form.instagram_url}
                onChange={(e) => update('instagram_url', e.target.value)}
                className="input-field"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'tiktokUrl')}</label>
              <input
                type="text"
                value={form.tiktok_url}
                onChange={(e) => update('tiktok_url', e.target.value)}
                className="input-field"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'mapsUrl')}</label>
              <input
                type="text"
                value={form.maps_url}
                onChange={(e) => update('maps_url', e.target.value)}
                className="input-field"
                placeholder="https://..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Promo Banner */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">{t(lang, 'promoEnabled')}</h3>
          <Toggle
            checked={form.promo_enabled}
            onChange={(v) => update('promo_enabled', v)}
          />
        </div>
        {form.promo_enabled && (
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'promoText')}</label>
              <textarea
                value={form.promo_text_en}
                onChange={(e) => update('promo_text_en', e.target.value)}
                className="input-field min-h-[70px] resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t(lang, 'promoTextAr')}</label>
              <textarea
                value={form.promo_text_ar}
                onChange={(e) => update('promo_text_ar', e.target.value)}
                className="input-field min-h-[70px] resize-none"
                dir="rtl"
              />
            </div>
          </div>
        )}
      </div>

      {/* Theme Color */}
      <div className="card p-5">
        <h3 className="font-bold mb-4">{t(lang, 'primaryColor')}</h3>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={form.primary_color}
            onChange={(e) => update('primary_color', e.target.value)}
            className="w-14 h-14 rounded-xl border-0 cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={form.primary_color}
            onChange={(e) => update('primary_color', e.target.value)}
            className="input-field flex-1"
          />
        </div>
      </div>

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? t(lang, 'settingsSaved') : t(lang, 'saveSettings')}
        </button>
      </div>

      {/* Change Password */}
      <PasswordChangeSection />
    </div>
  );
}

function PasswordChangeSection() {
  const { lang } = useApp();
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setMessage('');

    if (newPwd.length < 6) {
      setError(t(lang, 'passwordTooShort'));
      return;
    }
    if (newPwd !== confirmPwd) {
      setError(t(lang, 'passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { data, error: rpcError } = await supabase.rpc('change_admin_password', {
        p_old_password: oldPwd,
        p_new_password: newPwd,
      });

      if (rpcError) throw rpcError;

      if (data === true) {
        setMessage(t(lang, 'passwordChanged'));
        setOldPwd('');
        setNewPwd('');
        setConfirmPwd('');
      } else {
        setError(t(lang, 'wrongOldPassword'));
      }
    } catch {
      setError(t(lang, 'passwordChangeError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-stone-200 dark:border-stone-800">
      <div className="flex items-center gap-2 mb-4">
        <KeyRound className="w-5 h-5 text-[#a67c2e] dark:text-[#d5ad57]" />
        <h3 className="font-bold text-base text-[#a67c2e] dark:text-[#d5ad57]">{t(lang, 'changePassword')}</h3>
      </div>

      <form onSubmit={handleChange} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-bold mb-1.5 text-stone-600 dark:text-stone-300">
            {t(lang, 'oldPassword')}
          </label>
          <div className="relative">
            <Lock className="absolute top-1/2 -translate-y-1/2 start-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
            <input
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              placeholder={t(lang, 'enterOldPassword')}
              className="input-field ps-10"
              autoComplete="current-password"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-1.5 text-stone-600 dark:text-stone-300">
            {t(lang, 'newPassword')}
          </label>
          <div className="relative">
            <Lock className="absolute top-1/2 -translate-y-1/2 start-3.3 w-4 h-4 text-stone-400 pointer-events-none" />
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder={t(lang, 'enterNewPassword')}
              className="input-field ps-10"
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-1.5 text-stone-600 dark:text-stone-300">
            {t(lang, 'confirmPassword')}
          </label>
          <div className="relative">
            <Lock className="absolute top-1/2 -translate-y-1/2 start-3.5 w-4 h-4 text-stone-400 pointer-events-none" />
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder={t(lang, 'enterConfirmPassword')}
              className="input-field ps-10"
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-500 font-semibold">{error}</p>}
        {message && <p className="text-sm text-green-600 font-semibold">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          <KeyRound className="w-4 h-4" />
          {loading ? '...' : t(lang, 'changePassword')}
        </button>
      </form>
    </div>
  );
}
