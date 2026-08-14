import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Package, Star, Flame, Leaf, WheatOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Category, MenuItem, BadgeType } from '@/types';
import { ItemEditor } from './ItemEditor';
import { Toggle } from '@/components/ui/Toggle';

const badgeIcons: Record<BadgeType, typeof Star> = {
  best_seller: Star,
  spicy: Flame,
  vegetarian: Leaf,
  gluten_free: WheatOff,
};

export function MenuManager() {
  const { lang, settings } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const loadData = useCallback(async () => {
    const [catRes, itemRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('menu_items').select('*').order('sort_order'),
    ]);
    if (catRes.data) {
      setCategories(catRes.data as Category[]);
      if (catRes.data.length > 0 && !activeCategory) {
        setActiveCategory((catRes.data[0] as Category).id);
      }
    }
    if (itemRes.data) setItems(itemRes.data as MenuItem[]);
  }, [activeCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleAvailable = async (item: MenuItem) => {
    await supabase
      .from('menu_items')
      .update({ is_available: !item.is_available })
      .eq('id', item.id);
    loadData();
  };

  const handleDelete = async (item: MenuItem) => {
    if (!confirm(t(lang, 'deleteConfirm'))) return;
    await supabase.from('menu_items').delete().eq('id', item.id);
    loadData();
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setEditorOpen(true);
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setEditorOpen(true);
  };

  const filteredItems = activeCategory ? items.filter((i) => i.category_id === activeCategory) : items;

  return (
    <div>
      {/* Category filter */}
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'text-white shadow-md'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
              style={activeCategory === cat.id ? { backgroundColor: 'var(--color-primary)' } : {}}
            >
              {lang === 'ar' ? cat.name_ar : cat.name_en}
            </button>
          ))}
        </div>
        <button onClick={handleAddNew} className="btn-primary flex items-center gap-2 shrink-0">
          <Plus className="w-4 h-4" />
          {t(lang, 'addItem')}
        </button>
      </div>

      {/* Items list */}
      {filteredItems.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center">
          <Package className="w-12 h-12 text-stone-300 dark:text-stone-700 mb-3" />
          <p className="text-sm text-stone-400">{t(lang, 'noItems')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const name = lang === 'ar' ? item.name_ar : item.name_en;
            const desc = lang === 'ar' ? item.description_ar : item.description_en;
            return (
              <div key={item.id} className="card p-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0">
                  {item.image_url && (
                    <img src={item.image_url} alt={name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-sm">{name}</h4>
                    {item.badges?.map((b) => {
                      const Icon = badgeIcons[b as BadgeType];
                      return Icon ? (
                        <Icon key={b} className="w-3.5 h-3.5 text-amber-500" />
                      ) : null;
                    })}
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">{desc}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="font-bold text-sm" style={{ color: 'var(--color-primary)' }}>
                      {item.price.toFixed(2)} {settings?.currency}
                    </span>
                    {!item.is_available && (
                      <span className="text-xs font-semibold text-red-500">{t(lang, 'outOfStock')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Toggle
                    checked={item.is_available}
                    onChange={() => handleToggleAvailable(item)}
                  />
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-stone-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor */}
      <ItemEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        item={editingItem}
        categories={categories}
        onSaved={loadData}
      />
    </div>
  );
}
