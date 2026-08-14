import { useEffect, useState } from 'react';
import { Eye, ShoppingBag, Star, TrendingUp, Package } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { Order, Feedback, MenuItem } from '@/types';

export function Analytics() {
  const { lang, settings } = useApp();
  const [views, setViews] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    async function load() {
      const [vRes, oRes, fRes, iRes] = await Promise.all([
        supabase.from('page_views').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(10),
        supabase.from('feedback').select('*').order('created_at', { ascending: false }),
        supabase.from('menu_items').select('*'),
      ]);
      if (vRes.count != null) setViews(vRes.count);
      if (oRes.data) setOrders(oRes.data as Order[]);
      if (fRes.data) setFeedback(fRes.data as Feedback[]);
      if (iRes.data) setItems(iRes.data as MenuItem[]);
    }
    load();
  }, []);

  const avgRating =
    feedback.length > 0
      ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
      : '—';

  // Calculate popular items from orders
  const itemCounts: Record<string, { name: string; count: number }> = {};
  orders.forEach((order) => {
    order.items?.forEach((ci) => {
      if (!itemCounts[ci.itemId]) {
        itemCounts[ci.itemId] = {
          name: lang === 'ar' ? ci.name_ar : ci.name_en,
          count: 0,
        };
      }
      itemCounts[ci.itemId].count += ci.quantity;
    });
  });
  const popularItems = Object.values(itemCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const stats = [
    { label: t(lang, 'totalViews'), value: views, icon: Eye, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-500/10' },
    { label: t(lang, 'totalOrders'), value: orders.length, icon: ShoppingBag, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-500/10' },
    { label: t(lang, 'totalItems'), value: items.length, icon: Package, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-500/10' },
    { label: t(lang, 'avgRating'), value: avgRating, icon: Star, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-500/10' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    preparing: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
    ready: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400',
    completed: 'bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  };

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-4 sm:p-5">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 ${stat.bg}`}>
                <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`} />
              </div>
              <p className="text-2xl sm:text-3xl font-bold">{stat.value}</p>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Popular items */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
            <h3 className="font-bold">{t(lang, 'popularItems')}</h3>
          </div>
          {popularItems.length === 0 ? (
            <p className="text-sm text-stone-400 py-8 text-center">{t(lang, 'noOrders')}</p>
          ) : (
            <div className="space-y-3">
              {popularItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-medium truncate">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-stone-500 dark:text-stone-400 shrink-0">
                    {item.count}×
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
            <h3 className="font-bold">{t(lang, 'recentOrders')}</h3>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-stone-400 py-8 text-center">{t(lang, 'noOrders')}</p>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-stone-100 dark:border-stone-800 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {order.order_type === 'dine_in'
                        ? `${t(lang, 'dineIn')} · ${t(lang, 'tableNumber')} ${order.table_number}`
                        : `${order.customer_name} · ${order.order_type === 'pickup' ? t(lang, 'pickup') : t(lang, 'delivery')}`}
                    </p>
                    <p className="text-xs text-stone-400">
                      {new Date(order.created_at).toLocaleString(lang === 'ar' ? 'ar' : 'en', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-sm">{order.total.toFixed(0)} {settings?.currency}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColors[order.status] || statusColors.pending}`}>
                      {t(lang, order.status as 'pending') || order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
