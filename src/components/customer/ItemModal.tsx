import { useState, useMemo } from 'react';
import { Minus, Plus, Check } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import type { MenuItem, CartItem, Modifier, CartItemModifier, BadgeType } from '@/types';

interface ItemModalProps {
  item: MenuItem | null;
  open: boolean;
  onClose: () => void;
}

export function ItemModal({ item, open, onClose }: ItemModalProps) {
  const { lang, addToCart, settings } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number[]>>({});
  const [selectedSingle, setSelectedSingle] = useState<Record<number, number>>({});
  const [specialRequest, setSpecialRequest] = useState('');

  const name = item ? (lang === 'ar' ? item.name_ar : item.name_en) : '';
  const desc = item ? (lang === 'ar' ? item.description_ar : item.description_en) : '';

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    let price = item.price;
    item.modifiers?.forEach((mod, modIdx) => {
      const selected = selectedSingle[modIdx];
      if (selected != null && mod.options[selected]) {
        price += mod.options[selected].price;
      }
      const multi = selectedOptions[modIdx] || [];
      multi.forEach((optIdx) => {
        if (mod.options[optIdx]) price += mod.options[optIdx].price;
      });
    });
    return price;
  }, [item, selectedOptions, selectedSingle]);

  if (!item) return null;

  const handleSingleSelect = (modIdx: number, optIdx: number) => {
    setSelectedSingle((prev) => ({ ...prev, [modIdx]: optIdx }));
  };

  const handleMultiToggle = (modIdx: number, optIdx: number) => {
    setSelectedOptions((prev) => {
      const current = prev[modIdx] || [];
      if (current.includes(optIdx)) {
        return { ...prev, [modIdx]: current.filter((i) => i !== optIdx) };
      }
      return { ...prev, [modIdx]: [...current, optIdx] };
    });
  };

  const canAdd = () => {
    if (!item.modifiers) return true;
    for (let i = 0; i < item.modifiers.length; i++) {
      const mod = item.modifiers[i];
      if (mod.required && mod.type !== 'text') {
        if (mod.multi) {
          if ((selectedOptions[i] || []).length === 0) return false;
        } else {
          if (selectedSingle[i] == null) return false;
        }
      }
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!canAdd() || !item) return;

    const cartModifiers: CartItemModifier[] = [];
    item.modifiers?.forEach((mod, modIdx) => {
      if (mod.type === 'text') return;
      if (mod.multi) {
        (selectedOptions[modIdx] || []).forEach((optIdx) => {
          const opt = mod.options[optIdx];
          cartModifiers.push({
            modifierTitle: lang === 'ar' ? mod.title_ar : mod.title_en,
            optionLabel: lang === 'ar' ? opt.label_ar : opt.label_en,
            price: opt.price,
          });
        });
      } else {
        const optIdx = selectedSingle[modIdx];
        if (optIdx != null) {
          const opt = mod.options[optIdx];
          cartModifiers.push({
            modifierTitle: lang === 'ar' ? mod.title_ar : mod.title_en,
            optionLabel: lang === 'ar' ? opt.label_ar : opt.label_en,
            price: opt.price,
          });
        }
      }
    });

    const cartItem: CartItem = {
      id: `${item.id}-${Date.now()}`,
      itemId: item.id,
      name_en: item.name_en,
      name_ar: item.name_ar,
      basePrice: item.price,
      modifiers: cartModifiers,
      specialRequest: specialRequest || undefined,
      quantity,
      image_url: item.image_url,
    };

    addToCart(cartItem);
    resetState();
    onClose();
  };

  const resetState = () => {
    setQuantity(1);
    setSelectedOptions({});
    setSelectedSingle({});
    setSpecialRequest('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} size="lg">
      {/* Image */}
      <div className="relative aspect-[16/9] bg-stone-100 dark:bg-stone-800">
        {item.image_url && (
          <img src={item.image_url} alt={name} className="w-full h-full object-cover" />
        )}
        <button
          onClick={handleClose}
          className="absolute top-3 end-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/60 transition-colors"
        >
          <Plus className="w-5 h-5 rotate-45" />
        </button>
      </div>

      <div className="p-5">
        {/* Badges */}
        {item.badges && item.badges.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {item.badges.map((b) => (
              <Badge key={b} type={b as BadgeType} lang={lang} />
            ))}
          </div>
        )}

        {/* Name & Price */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h2 className="text-xl font-bold">{name}</h2>
          <span className="text-xl font-bold shrink-0" style={{ color: 'var(--color-primary)' }}>
            {item.price.toFixed(2)} {settings?.currency || 'SAR'}
          </span>
        </div>

        {/* Description */}
        {desc && (
          <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed mb-2">
            {desc}
          </p>
        )}

        {/* Calories */}
        {item.calories != null && (
          <p className="text-xs text-stone-400 mb-4">
            {item.calories} {t(lang, 'calories')}
          </p>
        )}

        {/* Modifiers */}
        {item.modifiers && item.modifiers.length > 0 && (
          <div className="space-y-5 mb-5">
            {item.modifiers.map((mod: Modifier, modIdx: number) => {
              if (mod.type === 'text') {
                return (
                  <div key={modIdx}>
                    <label className="block text-sm font-bold mb-2">
                      {lang === 'ar' ? mod.title_ar : mod.title_en}
                      <span className="text-stone-400 font-normal text-xs ms-1.5">
                        ({t(lang, 'optional')})
                      </span>
                    </label>
                    <textarea
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                      placeholder={t(lang, 'specialRequestPlaceholder')}
                      className="input-field min-h-[80px] resize-none"
                    />
                  </div>
                );
              }

              const title = lang === 'ar' ? mod.title_ar : mod.title_en;
              return (
                <div key={modIdx}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold">
                      {title}
                      {mod.required && (
                        <span className="text-red-500 text-xs ms-1.5">
                          ({t(lang, 'required')})
                        </span>
                      )}
                    </label>
                  </div>
                  <div className="space-y-2">
                    {mod.options.map((opt, optIdx) => {
                      const isSelected = mod.multi
                        ? (selectedOptions[modIdx] || []).includes(optIdx)
                        : selectedSingle[modIdx] === optIdx;
                      const label = lang === 'ar' ? opt.label_ar : opt.label_en;
                      return (
                        <button
                          key={optIdx}
                          onClick={() =>
                            mod.multi
                              ? handleMultiToggle(modIdx, optIdx)
                              : handleSingleSelect(modIdx, optIdx)
                          }
                          className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/10'
                              : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-${
                                mod.multi ? 'md' : 'full'
                              } border-2 flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-500'
                                  : 'border-stone-300 dark:border-stone-600'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <span className="text-sm font-medium">{label}</span>
                          </div>
                          {opt.price > 0 && (
                            <span className="text-sm font-semibold text-stone-500 dark:text-stone-400">
                              +{opt.price.toFixed(2)} {settings?.currency || 'SAR'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quantity & Add */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 rounded-xl p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-bold">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!canAdd()}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {t(lang, 'addToCart')} - {(unitPrice * quantity).toFixed(2)} {settings?.currency || 'SAR'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
