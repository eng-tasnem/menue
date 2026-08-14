import { useState } from 'react';
import { Star, Flame, Leaf, WheatOff } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Category, MenuItem, Modifier, BadgeType } from '@/types';

interface ItemEditorProps {
  open: boolean;
  onClose: () => void;
  item: MenuItem | null;
  categories: Category[];
  onSaved: () => void;
}

const allBadges: BadgeType[] = ['best_seller', 'spicy', 'vegetarian', 'gluten_free'];
const badgeIcons: Record<BadgeType, typeof Star> = {
  best_seller: Star,
  spicy: Flame,
  vegetarian: Leaf,
  gluten_free: WheatOff,
};

export function ItemEditor({ open, onClose, item, categories, onSaved }: ItemEditorProps) {
  const { lang, settings } = useApp();
  const isEdit = !!item;

  const [form, setForm] = useState({
    name_en: item?.name_en || '',
    name_ar: item?.name_ar || '',
    description_en: item?.description_en || '',
    description_ar: item?.description_ar || '',
    price: item?.price?.toString() || '',
    calories: item?.calories?.toString() || '',
    image_url: item?.image_url || '',
    category_id: item?.category_id || categories[0]?.id || '',
    is_available: item?.is_available ?? true,
    badges: item?.badges || [],
    modifiers: item?.modifiers || ([] as Modifier[]),
  });
  const [saving, setSaving] = useState(false);

  const updateForm = (key: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleBadge = (badge: BadgeType) => {
    setForm((prev) => ({
      ...prev,
      badges: prev.badges.includes(badge)
        ? prev.badges.filter((b) => b !== badge)
        : [...prev.badges, badge],
    }));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);

    const payload = {
      name_en: form.name_en,
      name_ar: form.name_ar,
      description_en: form.description_en,
      description_ar: form.description_ar,
      price: parseFloat(form.price) || 0,
      calories: form.calories ? parseInt(form.calories) : null,
      image_url: form.image_url,
      category_id: form.category_id,
      is_available: form.is_available,
      badges: form.badges,
      modifiers: form.modifiers,
    };

    try {
      if (isEdit && item) {
        await supabase.from('menu_items').update(payload).eq('id', item.id);
      } else {
        await supabase.from('menu_items').insert(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? t(lang, 'editItem') : t(lang, 'addItem')}
      size="lg"
    >
      <div className="p-5 space-y-4">
        {/* Names */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'itemName')}</label>
            <input
              type="text"
              value={form.name_en}
              onChange={(e) => updateForm('name_en', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'itemNameAr')}</label>
            <input
              type="text"
              value={form.name_ar}
              onChange={(e) => updateForm('name_ar', e.target.value)}
              className="input-field"
              dir="rtl"
            />
          </div>
        </div>

        {/* Descriptions */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'description')}</label>
            <textarea
              value={form.description_en}
              onChange={(e) => updateForm('description_en', e.target.value)}
              className="input-field min-h-[70px] resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'descriptionAr')}</label>
            <textarea
              value={form.description_ar}
              onChange={(e) => updateForm('description_ar', e.target.value)}
              className="input-field min-h-[70px] resize-none"
              dir="rtl"
            />
          </div>
        </div>

        {/* Price, Calories, Category */}
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'price')}</label>
            <input
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => updateForm('price', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'caloriesLabel')}</label>
            <input
              type="number"
              value={form.calories}
              onChange={(e) => updateForm('calories', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">{t(lang, 'category')}</label>
            <select
              value={form.category_id}
              onChange={(e) => updateForm('category_id', e.target.value)}
              className="input-field"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'ar' ? cat.name_ar : cat.name_en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Image URL */}
        <div>
          <label className="block text-sm font-bold mb-1.5">{t(lang, 'imageUrl')}</label>
          <input
            type="text"
            value={form.image_url}
            onChange={(e) => updateForm('image_url', e.target.value)}
            className="input-field"
            placeholder="https://..."
          />
          {form.image_url && (
            <div className="mt-2 w-24 h-24 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800">
              <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Badges */}
        <div>
          <label className="block text-sm font-bold mb-2">{t(lang, 'badges')}</label>
          <div className="flex flex-wrap gap-2">
            {allBadges.map((badge) => {
              const Icon = badgeIcons[badge];
              const isSelected = form.badges.includes(badge);
              return (
                <button
                  key={badge}
                  onClick={() => toggleBadge(badge)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'border-stone-200 dark:border-stone-700 text-stone-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t(lang, badge)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Availability */}
        <div className="flex items-center justify-between py-2">
          <label className="text-sm font-bold">{t(lang, 'availability')}</label>
          <Toggle
            checked={form.is_available}
            onChange={(v) => updateForm('is_available', v)}
            label={form.is_available ? t(lang, 'inStock') : t(lang, 'outOfStock')}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">
            {t(lang, 'cancel')}
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.name_en || !form.name_ar}
            className="btn-primary flex-1"
          >
            {t(lang, 'saveItem')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
