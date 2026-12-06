import { Check, Copy, Share2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PublicCertificate } from '../types';
import { buildShareUrl } from '../lib/certificates';
import type { TranslationDictionary } from '../lib/i18n';

interface ShareModalProps {
  certificate: PublicCertificate | null;
  t: TranslationDictionary;
  onClose: () => void;
}

export function ShareModal({ certificate, t, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!certificate) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const shareUrl = buildShareUrl(window.location.origin, certificate.certNumber);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy via temporary input selection
      const input = document.getElementById('share-certificate-url-input') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    }
  }

  async function handleNativeShare() {
    if (!navigator.share || !certificate) return;
    try {
      await navigator.share({
        title: `${t.academyName} — ${t.certificateLabel} #${certificate.certNumber}`,
        text: `${certificate.studentName} — ${t.certificateLabel} #${certificate.certNumber}`,
        url: shareUrl,
      });
    } catch {
      // User cancelled native share sheet
    }
  }

  const supportsNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="share-modal-title" className="text-lg font-bold text-slate-900">
            {t.shareModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <img
              src={certificate.imageUrl}
              alt={certificate.studentName}
              referrerPolicy="no-referrer"
              className="w-16 h-20 object-contain rounded-lg bg-white border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#1348C4] inline-flex items-center gap-1">
                <span>{t.certificateLabel}</span>
                <span className="font-mono-num" dir="ltr">
                  #{certificate.certNumber}
                </span>
              </div>
              <div dir="auto" className="text-base font-bold text-slate-900 truncate">
                {certificate.studentName}
              </div>
              <div className="text-xs text-slate-500 truncate">{t.academyName}</div>
            </div>
          </div>

          <div>
            <label
              htmlFor="share-certificate-url-input"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              {t.shareLinkLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="share-certificate-url-input"
                type="text"
                readOnly
                dir="ltr"
                value={shareUrl}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-mono-num text-slate-700 focus:outline-none focus:border-[#1348C4]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="h-10 px-4 rounded-xl bg-[#1348C4] hover:bg-[#0F3A9E] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.copiedLink}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.copyLink}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {supportsNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Share2 className="w-4 h-4 text-[#1348C4]" aria-hidden="true" />
              <span>{t.shareViaDevice}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
