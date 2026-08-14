import { useState, useEffect, useRef } from 'react';
import { QrCode, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/i18n';

export function QRGenerator() {
  const { lang, settings } = useApp();
  const [tableNumber, setTableNumber] = useState('');
  const [generated, setGenerated] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const baseUrl = window.location.origin + window.location.pathname;
  const qrUrl = tableNumber ? `${baseUrl}?table=${encodeURIComponent(tableNumber)}` : baseUrl;

  useEffect(() => {
    if (generated && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, qrUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: settings?.primary_color || '#D4A23A',
          light: '#ffffff',
        },
      }).catch(console.error);
    }
  }, [generated, qrUrl, settings?.primary_color]);

  const handleGenerate = () => {
    if (!tableNumber.trim()) return;
    setGenerated(true);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `table-${tableNumber}-qr.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-2">
          <QrCode className="w-6 h-6" style={{ color: 'var(--color-primary)' }} />
          <h2 className="text-lg font-bold">{t(lang, 'qrForTable')}</h2>
        </div>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
          {t(lang, 'qrInstructions')}
        </p>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder={t(lang, 'tableNumberLabel')}
            className="input-field flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={!tableNumber.trim()}
            className="btn-primary flex items-center gap-2 shrink-0"
          >
            <QrCode className="w-4 h-4" />
            {t(lang, 'generateQR')}
          </button>
        </div>

        {/* QR Display */}
        {generated && (
          <div className="flex flex-col items-center gap-4 animate-fade-in">
            <div className="p-4 bg-white rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800">
              <canvas ref={canvasRef} className="rounded-lg" />
            </div>
            <div className="text-center">
              <p className="text-sm text-stone-500 dark:text-stone-400 mb-1">
                {t(lang, 'tableNumberLabel')}: <span className="font-bold text-stone-900 dark:text-stone-100">{tableNumber}</span>
              </p>
              <p className="text-xs text-stone-400 break-all max-w-xs">{qrUrl}</p>
            </div>
            <button
              onClick={handleDownload}
              className="btn-primary flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {t(lang, 'downloadQR')}
            </button>
          </div>
        )}

        {!generated && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-3">
              <QrCode className="w-10 h-10 text-stone-300 dark:text-stone-600" />
            </div>
            <p className="text-sm text-stone-400">
              {lang === 'ar'
                ? 'أدخل رقم طاولة واضغط توليد'
                : 'Enter a table number and click generate'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
