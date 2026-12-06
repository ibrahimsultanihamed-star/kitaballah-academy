import { Mail, MessageCircle, MessagesSquare, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatMailtoUrl, formatWhatsappUrl } from '../lib/certificates';
import type { TranslationDictionary } from '../lib/i18n';

interface ContactFabProps {
  t: TranslationDictionary;
}

const WHATSAPP_NUMBER = '+20 11 19178692';
const ACADEMY_EMAIL = 'info@kitaballahacademy.com';

export function ContactFab({ t }: ContactFabProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="fixed bottom-5 end-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div className="flex flex-col gap-2 mb-1">
          <a
            href={formatWhatsappUrl(WHATSAPP_NUMBER)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 h-11 px-4 rounded-xl bg-white border border-slate-200 shadow-lg text-sm font-semibold text-slate-800 hover:border-[#1348C4] hover:text-[#1348C4] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
            <span>{t.contactWhatsapp}</span>
          </a>

          <a
            href={formatMailtoUrl(ACADEMY_EMAIL, t.academyName)}
            className="inline-flex items-center gap-2.5 h-11 px-4 rounded-xl bg-white border border-slate-200 shadow-lg text-sm font-semibold text-slate-800 hover:border-[#1348C4] hover:text-[#1348C4] transition-colors whitespace-nowrap"
          >
            <Mail className="w-4 h-4 text-[#1348C4] shrink-0" aria-hidden="true" />
            <span>{t.contactEmail}</span>
          </a>
        </div>
      )}

      <button
        type="button"
        aria-label={t.contactToggleLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-[50px] h-[50px] rounded-full bg-[#1348C4] hover:bg-[#0F3A9E] text-white border-2 border-[#F2B705] shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1348C4]"
      >
        {open ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessagesSquare className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
