import { Minus, Plus, Trash2, ShoppingBag, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import type { CartItem, OrderType } from '@/types';
import { useState } from 'react';
import { Checkout } from './Checkout';

export function Cart({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, cart, updateQty, removeFromCart, clearCart, settings, isRtl } = useApp();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const taxRate = (settings?.tax_rate || 0) / 100;
  const serviceFee = settings?.service_fee || 0;
  const subtotal = cart.reduce((sum, item) => {
    const modPrice = item.modifiers.reduce((s, m) => s + m.price, 0);
    return sum + (item.basePrice + modPrice) * item.quantity;
  }, 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax + serviceFee;

  const getItemTotal = (item: CartItem) => {
    const modPrice = item.modifiers.reduce((s, m) => s + m.price, 0);
    return (item.basePrice + modPrice) * item.quantity;
  };

  const handleClose = () => {
    onClose();
  };

  if (checkoutOpen) {
    return (
      <Checkout
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onBack={() => {
          setCheckoutOpen(false);
        }}
        onCartClose={handleClose}
        totals={{ subtotal, tax, serviceFee, total }}
      />
    );
  }

  return (
    <Modal open={open} onClose={handleClose} title={t(lang, 'yourCart')} size="md">
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
            <ShoppingBag className="w-8 h-8 text-stone-400" />
          </div>
          <p className="font-bold text-lg mb-1">{t(lang, 'cartEmpty')}</p>
          <p className="text-sm text-stone-500 dark:text-stone-400 text-center">
            {t(lang, 'cartEmptyDesc')}
          </p>
        </div>
      ) : (
        <div className="p-5">
          {/* Items */}
          <div className="space-y-3 mb-4">
            {cart.map((item) => {
              const name = lang === 'ar' ? item.name_ar : item.name_en;
              return (
                <div key={item.id} className="flex gap-3 pb-3 border-b border-stone-100 dark:border-stone-800 last:border-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 shrink-0">
                    {item.image_url && (
                      <img src={item.image_url} alt={name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm">{name}</h4>
                    {item.modifiers.length > 0 && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {item.modifiers.map((m) => m.optionLabel).join(' • ')}
                      </p>
                    )}
                    {item.specialRequest && (
                      <p className="text-xs text-stone-400 mt-0.5 italic">
                        "{item.specialRequest}"
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 rounded-lg p-0.5">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm" style={{ color: 'var(--color-primary)' }}>
                          {getItemTotal(item).toFixed(2)} {settings?.currency || 'SAR'}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="space-y-2 py-3 border-t border-stone-200 dark:border-stone-800">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500 dark:text-stone-400">{t(lang, 'subtotal')}</span>
              <span className="font-semibold">{subtotal.toFixed(2)} {settings?.currency || 'SAR'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-stone-500 dark:text-stone-400">
                {t(lang, 'tax')} ({settings?.tax_rate || 0}%)
              </span>
              <span className="font-semibold">{tax.toFixed(2)} {settings?.currency || 'SAR'}</span>
            </div>
            {serviceFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-stone-500 dark:text-stone-400">{t(lang, 'serviceFee')}</span>
                <span className="font-semibold">{serviceFee.toFixed(2)} {settings?.currency || 'SAR'}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="font-bold">{t(lang, 'total')}</span>
              <span className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>
                {total.toFixed(2)} {settings?.currency || 'SAR'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={clearCart}
              className="btn-danger flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {t(lang, 'clearCart')}
            </button>
            <button
              onClick={() => setCheckoutOpen(true)}
              className="btn-primary flex-1"
            >
              {t(lang, 'checkout')}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
