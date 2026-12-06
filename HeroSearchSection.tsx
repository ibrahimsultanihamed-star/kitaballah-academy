import { Search, X } from 'lucide-react';
import type { TranslationDictionary } from '../lib/i18n';

interface HeroSearchSectionProps {
  t: TranslationDictionary;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filteredCount: number;
  totalCount: number;
  highlightedCertNumber: number | null;
  onClearHighlight: () => void;
}

export function HeroSearchSection({
  t,
  searchQuery,
  onSearchChange,
  filteredCount,
  totalCount,
  highlightedCertNumber,
  onClearHighlight,
}: HeroSearchSectionProps) {
  return (
    <section className="bg-gradient-to-b from-[#F4F7FF] via-white to-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-6 sm:pt-10 sm:pb-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-0.5 w-6 bg-[#F2B705]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-[#1348C4]">
              {t.heroKicker}
            </span>
            <span className="h-0.5 w-6 bg-[#F2B705]" aria-hidden="true" />
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance mb-3">
            {t.heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto mb-7">
            {t.heroSubtitle}
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <label htmlFor="certificate-search-input" className="sr-only">
              {t.searchLabel}
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-5 h-5 text-slate-400 absolute start-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="certificate-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-12 sm:h-13 ps-12 pe-12 rounded-xl border border-slate-200 bg-white text-sm sm:text-base text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-[#1348C4] focus:ring-2 focus:ring-[#1348C4]/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label={t.clearSearch}
                  onClick={() => onSearchChange('')}
                  className="absolute end-3 w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-slate-500 tabular-nums">
              <span>{t.showingCount(filteredCount, totalCount)}</span>
              {highlightedCertNumber !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1348C4] font-medium">
                    {t.sharedHighlightNotice(highlightedCertNumber)}
                  </span>
                  <button
                    type="button"
                    onClick={onClearHighlight}
                    className="text-xs font-semibold text-[#1348C4] underline underline-offset-4 hover:text-[#0F3A9E] cursor-pointer"
                  >
                    {t.viewAllCertificates}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
