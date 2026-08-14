import { useState } from 'react';
import { Star, Check } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';

export function Feedback({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useApp();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0 || submitting) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from('feedback').insert({
        rating,
        comment: comment.trim() || null,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (err) {
      console.error('Feedback error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (success) {
      setRating(0);
      setHover(0);
      setComment('');
      setSuccess(false);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={t(lang, 'feedback')} size="sm">
      {success ? (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Check className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold mb-2">{t(lang, 'thankYou')}</h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 text-center">
            {t(lang, 'thankYouDesc')}
          </p>
        </div>
      ) : (
        <div className="p-5">
          <div className="text-center mb-5">
            <h3 className="text-lg font-bold mb-1">{t(lang, 'feedbackTitle')}</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400">{t(lang, 'feedbackDesc')}</p>
          </div>

          {/* Stars */}
          <div className="flex justify-center gap-2 mb-5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`w-10 h-10 ${
                    (hover || rating) >= star
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-stone-300 dark:text-stone-600'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Comment */}
          <div className="mb-5">
            <label className="block text-sm font-bold mb-2">{t(lang, 'yourComment')}</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t(lang, 'commentPlaceholder')}
              className="input-field min-h-[100px] resize-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={rating === 0 || submitting}
            className="btn-primary w-full"
          >
            {t(lang, 'submitFeedback')}
          </button>
        </div>
      )}
    </Modal>
  );
}
