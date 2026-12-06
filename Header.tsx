import { Check, Globe, LayoutDashboard, LogOut, Menu, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface HeaderProps {
  t: TranslationDictionary;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isOwner: boolean;
  activeView: 'gallery' | 'dashboard';
  onNavigateView: (view: 'gallery' | 'dashboard') => void;
  onAddCertificateClick: () => void;
  onLogout: () => void;
  onLogoClick: () => void;
}

const LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-12-02_at_12.41.53_AM_25d2b8b0.jpeg';

export function Header({
  t,
  language,
  onChangeLanguage,
  isOwner,
  activeView,
  onNavigateView,
  onAddCertificateClick,
  onLogout,
  onLogoClick,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(event: MouseEvent) {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Mark & Wordmark */}
        <button
          type="button"
          onClick={() => {
            onNavigateView('gallery');
            onLogoClick();
          }}
          className="flex items-center gap-3 text-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1348C4] shrink-0 cursor-pointer"
        >
          <img
            src={LOGO_URL}
            alt={t.academyName}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-lg object-cover border border-[#F2B705]/40 shrink-0"
          />
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {t.academyName}
          </span>
        </button>

        {/* Zone 2: Concise Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#certificates-gallery"
            onClick={() => onNavigateView('gallery')}
            className={`hover:text-[#1348C4] transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeView === 'gallery' ? 'text-[#1348C4] font-semibold' : ''
            }`}
          >
            {t.navGallery}
          </a>
          <a
            href="#about-academy"
            onClick={() => onNavigateView('gallery')}
            className="hover:text-[#1348C4] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            {t.navAbout}
          </a>
          {isOwner && (
            <button
              type="button"
              onClick={() => onNavigateView('dashboard')}
              className={`hover:text-[#1348C4] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                activeView === 'dashboard' ? 'text-[#1348C4] font-semibold' : ''
              }`}
            >
              {t.navDashboard}
            </button>
          )}
        </nav>

        {/* Zone 3: Primary CTA + Menu Button */}
        <div className="flex items-center gap-2.5 shrink-0" ref={menuContainerRef}>
          <button
            type="button"
            onClick={onAddCertificateClick}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1348C4] hover:bg-[#0F3A9E] active:bg-[#0B2C7A] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1348C4]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.addCertificate}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label={t.menuLabel}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#1348C4] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1348C4]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute end-0 mt-2 w-60 rounded-xl bg-white border border-slate-200 shadow-lg py-2 z-50"
              >
                <div className="px-3.5 py-2 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
                    <Globe className="w-3.5 h-3.5 text-[#1348C4]" aria-hidden="true" />
                    <span>{t.languageSectionTitle}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {(['en', 'ar', 'fa'] as LanguageCode[]).map((code) => {
                      const active = language === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            onChangeLanguage(code);
                            setMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EFF4FF] text-[#1348C4] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>{t.languages[code]}</span>
                          {active && <Check className="w-4 h-4 text-[#1348C4]" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="md:hidden px-2 py-1.5 border-b border-slate-100 flex flex-col gap-0.5">
                  <a
                    href="#certificates-gallery"
                    role="menuitem"
                    onClick={() => {
                      onNavigateView('gallery');
                      setMenuOpen(false);
                    }}
                    className="px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {t.navGallery}
                  </a>
                  <a
                    href="#about-academy"
                    role="menuitem"
                    onClick={() => {
                      onNavigateView('gallery');
                      setMenuOpen(false);
                    }}
                    className="px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {t.navAbout}
                  </a>
                </div>

                {isOwner && (
                  <div className="px-2 pt-1.5 flex flex-col gap-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onNavigateView(activeView === 'dashboard' ? 'gallery' : 'dashboard');
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 cursor-pointer text-start"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#1348C4]" aria-hidden="true" />
                      <span>
                        {activeView === 'dashboard' ? t.backToGallery : t.navDashboard}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onLogout();
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 cursor-pointer text-start"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>{t.logoutButton}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
