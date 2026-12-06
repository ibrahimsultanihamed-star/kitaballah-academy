import { Heart, Share2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { PublicCertificate } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface CertificateLightboxModalProps {
  certificate: PublicCertificate | null;
  t: TranslationDictionary;
  onClose: () => void;
  onLike: (cert: PublicCertificate) => Promise<void>;
  onShare: (cert: PublicCertificate) => void;
}

export function CertificateLightboxModal({
  certificate,
  t,
  onClose,
  onLike,
  onShare,
}: CertificateLightboxModalProps) {
  useEffect(() => {
    if (!certificate) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-cert-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col md:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-3 end-3 z-10 w-10 h-10 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shadow-xs cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Full High-Res Certificate View */}
        <div className="md:w-3/5 bg-slate-50 flex items-center justify-center p-4 sm:p-6 overflow-auto max-h-[55vh] md:max-h-[92vh]">
          <img
            src={certificate.imageUrl}
            alt={`${t.certificateLabel} #${certificate.certNumber} — ${certificate.studentName}`}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[50vh] md:max-h-[82vh] w-auto h-auto object-contain rounded-lg shadow-sm"
          />
        </div>

        {/* Certificate Details */}
        <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between bg-white border-t md:border-t-0 md:border-s border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-semibold text-[#1348C4] inline-flex items-center gap-1">
                <span>{t.certificateLabel}</span>
                <span className="font-mono-num" dir="ltr">
                  #{certificate.certNumber}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.academyName}</span>
            </div>

            <h2
              id="lightbox-cert-title"
              dir="auto"
              className="text-xl sm:text-2xl font-bold text-slate-900 mb-3"
            >
              {certificate.studentName}
            </h2>

            <p dir="auto" className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {certificate.description}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={certificate.liked}
              onClick={() => onLike(certificate)}
              aria-pressed={certificate.liked}
              className={`flex-1 h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold border transition-colors ${
                certificate.liked
                  ? 'bg-[#FEF9E7] text-[#8F6400] border-[#F2B705]/70 cursor-default'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#F2B705] hover:bg-[#FEF9E7]/60 cursor-pointer'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${certificate.liked ? 'fill-[#F2B705] text-[#D99B00]' : ''}`}
                aria-hidden="true"
              />
              <span>{certificate.liked ? t.likedButton : t.likeButton}</span>
            </button>

            <button
              type="button"
              onClick={() => onShare(certificate)}
              className="flex-1 h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold bg-[#1348C4] text-white hover:bg-[#0F3A9E] transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.shareButton}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
