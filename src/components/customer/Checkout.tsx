import { useState } from 'react';
import { ArrowLeft, Store, ShoppingBag, Bike, Check, MessageCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import type { OrderType } from '@/types';

interface CheckoutProps {
  open: boolean;
  onClose: () => void;
  onBack: () => void;
  onCartClose: () => void;
  totals: { subtotal: number; tax: number; serviceFee: number; total: number };
}

export function Checkout({ open, onClose, onBack, onCartClose, totals }: CheckoutProps) {
  const { lang, cart, settings, clearCart, isRtl } = useApp();
  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [tableNumber, setTableNumber] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const orderTypes: { type: OrderType; icon: typeof Store; label: string }[] = [
    { type: 'dine_in', icon: Store, label: t(lang, 'dineIn') },
    { type: 'pickup', icon: ShoppingBag, label: t(lang, 'pickup') },
    { type: 'delivery', icon: Bike, label: t(lang, 'delivery') },
  ];

  const canSubmit = () => {
    if (orderType === 'dine_in') return tableNumber.trim() !== '';
    if (orderType === 'pickup') return name.trim() !== '' && phone.trim() !== '';
    if (orderType === 'delivery') return name.trim() !== '' && phone.trim() !== '' && address.trim() !== '';
    return false;
  };

  const buildWhatsAppMessage = () => {
    const lines: string[] = [];
    lines.push(`*${lang === 'ar' ? settings?.restaurant_name_ar : settings?.restaurant_name_en}*`);
    lines.push('');
    lines.push(`*${t(lang, 'orderSummary')}*`);
    lines.push('');

    cart.forEach((item) => {
      const itemName = lang === 'ar' ? item.name_ar : item.name_en;
      lines.push(`• ${item.quantity}x ${itemName}`);
      if (item.modifiers.length > 0) {
        item.modifiers.forEach((m) => {
          lines.push(`   - ${m.optionLabel}${m.price > 0 ? ` (+${m.price.toFixed(2)})` : ''}`);
        });
      }
      if (item.specialRequest) {
        lines.push(`   - "${item.specialRequest}"`);
      }
    });

    lines.push('');
    lines.push(`${t(lang, 'subtotal')}: ${totals.subtotal.toFixed(2)} ${settings?.currency}`);
    lines.push(`${t(lang, 'tax')}: ${totals.tax.toFixed(2)} ${settings?.currency}`);
    if (totals.serviceFee > 0) {
      lines.push(`${t(lang, 'serviceFee')}: ${totals.serviceFee.toFixed(2)} ${settings?.currency}`);
    }
    lines.push(`*${t(lang, 'total')}: ${totals.total.toFixed(2)} ${settings?.currency}*`);
    lines.push('');

    if (orderType === 'dine_in') {
      lines.push(`${t(lang, 'tableNumber')}: ${tableNumber}`);
    } else {
      lines.push(`${t(lang, 'customerName')}: ${name}`);
      lines.push(`${t(lang, 'phone')}: ${phone}`);
      if (orderType === 'delivery') {
        lines.push(`${t(lang, 'address')}: ${address}`);
      }
      lines.push(`${t(lang, 'orderType')}: ${orderType === 'pickup' ? t(lang, 'pickup') : t(lang, 'delivery')}`);
    }

    return encodeURIComponent(lines.join('\n'));
  };

  const handleSubmit = async () => {
    if (!canSubmit() || submitting) return;
    setSubmitting(true);

    try {
      // Save order to database
      const { error } = await supabase.from('orders').insert({
        order_type: orderType,
        table_number: orderType === 'dine_in' ? tableNumber : null,
        customer_name: orderType !== 'dine_in' ? name : null,
        customer_phone: orderType !== 'dine_in' ? phone : null,
        customer_address: orderType === 'delivery' ? address : null,
        items: cart,
        subtotal: totals.subtotal,
        tax: totals.tax,
        service_fee: totals.serviceFee,
        total: totals.total,
        status: 'pending',
      });

      if (error) throw error;

      // For pickup/delivery, open WhatsApp
      if (orderType !== 'dine_in' && settings?.whatsapp_number) {
        const message = buildWhatsAppMessage();
        const waUrl = `https://wa.me/${settings.whatsapp_number}?text=${message}`;
        window.open(waUrl, '_blank');
      }

      setSuccess(true);
      clearCart();
    } catch (err) {
      console.error('Order error:', err);
      alert(lang === 'ar' ? 'حدث خطأ، يرجى المحاولة مرة أخرى' : 'An error occurred, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (success) {
      setSuccess(false);
      setTableNumber('');
      setName('');
      setPhone('');
      setAddress('');
      setOrderType('dine_in');
      onCartClose();
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    onClose();
    onBack();
  };

  return (
    <Modal open={open} onClose={handleClose} title={t(lang, 'orderSummary')} size="md">
      {success ? (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Check className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold mb-2">{t(lang, 'orderPlaced')}</h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 text-center mb-6">
            {orderType === 'dine_in' ? t(lang, 'orderPlacedDescDineIn') : t(lang, 'orderPlacedDesc')}
          </p>
          <button onClick={handleClose} className="btn-primary">
            {t(lang, 'newOrder')}
          </button>
        </div>
      ) : (
        <div className="p-5">
          {/* Order Type */}
          <h3 className="text-sm font-bold mb-3">{t(lang, 'orderType')}</h3>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {orderTypes.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                  orderType === type
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/10'
                    : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600'
                }`}
              >
                <Icon
                  className={`w-6 h-6 ${orderType === type ? 'text-amber-500' : 'text-stone-400'}`}
                  style={orderType === type ? { color: 'var(--color-primary)' } : {}}
                />
                <span className="text-xs font-bold">{label}</span>
              </button>
            ))}
          </div>

          {/* Dynamic fields */}
          {orderType === 'dine_in' && (
            <div className="mb-5">
              <label className="block text-sm font-bold mb-2">{t(lang, 'tableNumber')}</label>
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder={t(lang, 'enterTableNumber')}
                className="input-field"
              />
            </div>
          )}

          {orderType !== 'dine_in' && (
            <>
              <div className="mb-3">
                <label className="block text-sm font-bold mb-2">{t(lang, 'customerName')}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(lang, 'enterName')}
                  className="input-field"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-bold mb-2">{t(lang, 'phone')}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t(lang, 'enterPhone')}
                  className="input-field"
                />
              </div>
              {orderType === 'delivery' && (
                <div className="mb-5">
                  <label className="block text-sm font-bold mb-2">{t(lang, 'address')}</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t(lang, 'enterAddress')}
                    className="input-field min-h-[80px] resize-none"
                  />
                </div>
              )}
            </>
          )}

          {/* Summary */}
          <div className="space-y-2 py-3 border-t border-stone-200 dark:border-stone-800">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500 dark:text-stone-400">{t(lang, 'subtotal')}</span>
              <span className="font-semibold">{totals.subtotal.toFixed(2)} {settings?.currency}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-stone-500 dark:text-stone-400">{t(lang, 'tax')}</span>
              <span className="font-semibold">{totals.tax.toFixed(2)} {settings?.currency}</span>
            </div>
            {totals.serviceFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-stone-500 dark:text-stone-400">{t(lang, 'serviceFee')}</span>
                <span className="font-semibold">{totals.serviceFee.toFixed(2)} {settings?.currency}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800">
              <span className="font-bold">{t(lang, 'total')}</span>
              <span className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>
                {totals.total.toFixed(2)} {settings?.currency}
              </span>
            </div>
          </div>

          {/* Payment note */}
          <p className="text-xs text-stone-400 text-center my-3">
            {lang === 'ar'
              ? 'الدفع نقداً أو بالبطاقة عند الاستلام'
              : 'Cash or card payment on delivery'}
          </p>

          {/* Actions */}
          <div className="flex gap-2">
            <button onClick={handleBack} className="btn-secondary flex items-center gap-2">
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              {t(lang, 'back')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit() || submitting}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {orderType === 'dine_in' ? (
                <>
                  <Store className="w-4 h-4" />
                  {t(lang, 'placeOrder')}
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" />
                  {t(lang, 'sendWhatsApp')}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
