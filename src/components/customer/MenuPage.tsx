import { useState, useEffect, useMemo } from 'react';
import { Search, UtensilsCrossed } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { supabase } from '@/lib/supabase';
import { t } from '@/lib/i18n';
import type { Category, MenuItem } from '@/types';
import { Header } from '@/components/customer/Header';
import { PromoBanner } from '@/components/customer/PromoBanner';
import { CategoryNav } from '@/components/customer/CategoryNav';
import { ItemCard } from '@/components/customer/ItemCard';
import { ItemModal } from '@/components/customer/ItemModal';
import { Cart } from '@/components/customer/Cart';
import { Feedback } from '@/components/customer/Feedback';
import { Footer } from '@/components/customer/Footer';

export function MenuPage() {
  const { lang, settings } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Apply primary color from settings
    if (settings?.primary_color) {
      document.documentElement.style.setProperty('--color-primary', settings.primary_color);
    }
  }, [settings]);

  useEffect(() => {
    async function loadData() {
      const [catRes, itemRes] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('menu_items').select('*').order('sort_order'),
      ]);
      if (catRes.data) setCategories(catRes.data as Category[]);
      if (itemRes.data) setItems(itemRes.data as MenuItem[]);
      setLoading(false);
    }
    loadData();
  }, []);

  // Track page view
  useEffect(() => {
    supabase.from('page_views').insert({ path: '/' }).then();
  }, []);

  const filteredItems = useMemo(() => {
    let result = items;
    if (activeCategory !== 'all') {
      result = result.filter((i) => i.category_id === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.name_en.toLowerCase().includes(q) ||
          i.name_ar.includes(search) ||
          i.description_en.toLowerCase().includes(q) ||
          i.description_ar.includes(search)
      );
    }
    return result;
  }, [items, activeCategory, search]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center animate-pulse"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <p className="text-sm text-stone-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header onCartClick={() => setCartOpen(true)} />
      <PromoBanner />

      {/* Search bar */}
      <div className="max-w-5xl mx-auto px-4 pt-4">
        <div className="relative">
          <Search className="absolute top-1/2 -translate-y-1/2 start-4 w-5 h-5 text-stone-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(lang, 'search')}
            className="input-field ps-12"
          />
        </div>
      </div>

      <CategoryNav
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        lang={lang}
      />

      {/* Items grid */}
      <main className="max-w-5xl mx-auto px-4 py-5">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-3">
              <Search className="w-8 h-8 text-stone-400" />
            </div>
            <p className="text-sm text-stone-500 dark:text-stone-400">{t(lang, 'noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={() => setSelectedItem(item)}
              />
            ))}
          </div>
        )}
      </main>

      <Footer onFeedback={() => setFeedbackOpen(true)} />

      {/* Modals */}
      <ItemModal
        item={selectedItem}
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />
      <Cart open={cartOpen} onClose={() => setCartOpen(false)} />
      <Feedback open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}
