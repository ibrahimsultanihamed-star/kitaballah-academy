import { Award, Expand, Heart, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { PublicCertificate } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface CertificateCardProps {
  certificate: PublicCertificate;
  t: TranslationDictionary;
  isHighlighted?: boolean;
  onOpenLightbox: (cert: PublicCertificate) => void;
  onLike: (cert: PublicCertificate) => Promise<void>;
  onShare: (cert: PublicCertificate) => void;
}

export function CertificateCard({
  certificate,
  t,
  isHighlighted = false,
  onOpenLightbox,
  onLike,
  onShare,
}: CertificateCardProps) {
  const [imgError, setImgError] = useState(false);
  const [likePending, setLikePending] = useState(false);

  async function handleLikeClick() {
    if (certificate.liked || likePending) return;
    setLikePending(true);
    try {
      await onLike(certificate);
    } finally {
      setLikePending(false);
    }
  }

  return (
    <article
      id={`certificate-card-${certificate.certNumber}`}
      data-testid={`certificate-card-${certificate.certNumber}`}
      className={`group flex flex-col bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
        isHighlighted
          ? 'border-[#1348C4] ring-2 ring-[#F2B705]/70 shadow-md'
          : 'border-slate-200/90 shadow-xs hover:shadow-md hover:border-[#1348C4]/35'
      }`}
    >
      {/* Clickable Certificate Image */}
      <button
        type="button"
        onClick={() => onOpenLightbox(certificate)}
        aria-label={`${t.viewFullCertificate} — ${certificate.studentName} #${certificate.certNumber}`}
        className="relative w-full aspect-[4/5] bg-slate-50 border-b border-slate-100 overflow-hidden cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1348C4]"
      >
        {!imgError ? (
          <img
            src={certificate.imageUrl}
            alt={`${t.certificateLabel} #${certificate.certNumber} — ${certificate.studentName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain p-2 sm:p-3 transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFF4FF] to-[#FEF9E7]">
            <Award className="w-10 h-10 text-[#1348C4] mb-2" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-800">{certificate.studentName}</span>
            <span className="text-xs text-slate-500 font-mono-num mt-1">
              #{certificate.certNumber}
            </span>
          </div>
        )}

        <span
          aria-hidden="true"
          className="absolute bottom-3 end-3 w-9 h-9 rounded-lg bg-white/90 border border-slate-200/80 text-slate-700 shadow-xs flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150"
        >
          <Expand className="w-4 h-4 text-[#1348C4]" />
        </span>
      </button>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
          <span className="font-semibold text-[#1348C4] inline-flex items-center gap-1">
            <span>{t.certificateLabel}</span>
            <span className="font-mono-num" dir="ltr">
              #{certificate.certNumber}
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{t.studentLabel}</span>
        </div>

        <h2 dir="auto" className="text-lg font-bold text-slate-900 leading-snug mb-2">
          {certificate.studentName}
        </h2>

        <p dir="auto" className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-5">
          {certificate.description}
        </p>

        {/* Action Row: Like (no public count!) + Share */}
        <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-center gap-2.5">
          <button
            type="button"
            disabled={certificate.liked || likePending}
            onClick={handleLikeClick}
            aria-pressed={certificate.liked}
            aria-label={`${certificate.liked ? t.likedButton : t.likeButton} — ${certificate.studentName} #${certificate.certNumber}`}
            className={`flex-1 h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold border transition-all duration-150 whitespace-nowrap ${
              certificate.liked
                ? 'bg-[#FEF9E7] text-[#8F6400] border-[#F2B705]/70 cursor-default'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#F2B705] hover:bg-[#FEF9E7]/60 hover:text-[#8F6400] cursor-pointer active:scale-[0.98]'
            }`}
          >
            <Heart
              className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                certificate.liked ? 'fill-[#F2B705] text-[#D99B00] scale-110' : ''
              }`}
              aria-hidden="true"
            />
            <span>{certificate.liked ? t.likedButton : t.likeButton}</span>
          </button>

          <button
            type="button"
            onClick={() => onShare(certificate)}
            aria-label={`${t.shareButton} — ${certificate.studentName} #${certificate.certNumber}`}
            className="flex-1 h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#EFF4FF] hover:text-[#1348C4] hover:border-[#1348C4]/35 transition-colors duration-150 whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.shareButton}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
