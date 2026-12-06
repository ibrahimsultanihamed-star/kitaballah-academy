import { Award, RefreshCw } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CertificateCard } from './components/CertificateCard';
import { CertificateFormModal } from './components/CertificateFormModal';
import { CertificateLightboxModal } from './components/CertificateLightboxModal';
import { ContactFab } from './components/ContactFab';
import { Header } from './components/Header';
import { HeroSearchSection } from './components/HeroSearchSection';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import { ShareModal } from './components/ShareModal';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { filterCertificates, parseCertQueryParam } from './lib/certificates';
import { translations } from './lib/i18n';
import type { AdminCertificate, AdminStats, LanguageCode, PublicCertificate } from './types';

const LANG_STORAGE_KEY = 'kitaballah_lang';

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ar' || saved === 'fa') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage);
  const t = translations[language];

  const [certificates, setCertificates] = useState<PublicCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedCertNumber, setHighlightedCertNumber] = useState<number | null>(() =>
    parseCertQueryParam(window.location.search),
  );
  const [lightboxCert, setLightboxCert] = useState<PublicCertificate | null>(null);
  const [shareCert, setShareCert] = useState<PublicCertificate | null>(null);

  // Owner session held strictly in React state memory
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingOpenAddForm, setPendingOpenAddForm] = useState(false);

  const [activeView, setActiveView] = useState<'gallery' | 'dashboard'>('gallery');
  const [adminCertificates, setAdminCertificates] = useState<AdminCertificate[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats>({
    totalCertificates: 0,
    totalLikes: 0,
    totalShares: 0,
    nextCertNumber: 1,
  });
  const [adminLoading, setAdminLoading] = useState(false);

  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    editing: AdminCertificate | null;
  }>({ open: false, mode: 'add', editing: null });

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  // Synchronize HTML dir, lang, and title with chosen language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = t.dir;
    document.title = t.academyName;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
  }, [language, t.academyName, t.dir]);

  const fetchPublicCertificates = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch('/api/certificates');
      if (!res.ok) throw new Error('Failed to load');
      const data = (await res.json()) as { certificates: PublicCertificate[] };
      setCertificates(data.certificates);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdminData = useCallback(
    async (token: string) => {
      setAdminLoading(true);
      try {
        const res = await fetch('/api/admin/certificates', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setOwnerToken(null);
          setActiveView('gallery');
          return;
        }
        if (!res.ok) throw new Error('Failed to load admin data');
        const data = (await res.json()) as {
          certificates: AdminCertificate[];
          stats: AdminStats;
        };
        setAdminCertificates(data.certificates);
        setAdminStats(data.stats);
      } catch {
        showToast('error', t.errorGeneric);
      } finally {
        setAdminLoading(false);
      }
    },
    [showToast, t.errorGeneric],
  );

  useEffect(() => {
    void fetchPublicCertificates();
  }, [fetchPublicCertificates]);

  const initialSharedHandledRef = useRef(false);

  // Auto-open shared certificate in lightbox if ?cert=N is present in URL on first load
  useEffect(() => {
    if (initialSharedHandledRef.current || loading || highlightedCertNumber === null) return;
    initialSharedHandledRef.current = true;
    const target = certificates.find((c) => c.certNumber === highlightedCertNumber);
    if (target) {
      setLightboxCert(target);
      const card = document.getElementById(`certificate-card-${target.certNumber}`);
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [loading, highlightedCertNumber, certificates]);

  // Keep lightbox certificate synced if liked while open
  useEffect(() => {
    if (!lightboxCert) return;
    const updated = certificates.find((c) => c.certNumber === lightboxCert.certNumber);
    if (updated && updated !== lightboxCert) {
      setLightboxCert(updated);
    }
  }, [certificates, lightboxCert]);

  const filteredCertificates = useMemo(
    () => filterCertificates(certificates, searchQuery),
    [certificates, searchQuery],
  );

  async function handleLike(cert: PublicCertificate) {
    if (cert.liked) {
      showToast('error', t.alreadyLikedMessage);
      return;
    }

    try {
      const res = await fetch(`/api/certificates/${cert.certNumber}/like`, {
        method: 'POST',
      });

      if (res.status === 409) {
        setCertificates((prev) =>
          prev.map((item) =>
            item.certNumber === cert.certNumber ? { ...item, liked: true } : item,
          ),
        );
        showToast('error', t.alreadyLikedMessage);
        return;
      }

      if (!res.ok) {
        showToast('error', t.likeError);
        return;
      }

      setCertificates((prev) =>
        prev.map((item) =>
          item.certNumber === cert.certNumber ? { ...item, liked: true } : item,
        ),
      );
      if (ownerToken) {
        void fetchAdminData(ownerToken);
      }
    } catch {
      showToast('error', t.likeError);
    }
  }

  function handleShare(cert: PublicCertificate) {
    setShareCert(cert);
    void fetch(`/api/certificates/${cert.certNumber}/share`, {
      method: 'POST',
    }).then(() => {
      if (ownerToken) {
        void fetchAdminData(ownerToken);
      }
    });
  }

  function handleClearHighlight() {
    setHighlightedCertNumber(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('cert');
    window.history.replaceState({}, '', url.pathname + url.search);
  }

  function handleAddCertificateClick() {
    if (!ownerToken) {
      setPendingOpenAddForm(true);
      setAuthModalOpen(true);
      return;
    }
    setLightboxCert(null);
    setActiveView('dashboard');
    void fetchAdminData(ownerToken);
    setFormModalState({ open: true, mode: 'add', editing: null });
  }

  function handleAuthenticated(token: string) {
    setOwnerToken(token);
    setAuthModalOpen(false);
    setLightboxCert(null);
    setActiveView('dashboard');
    void fetchAdminData(token);
    if (pendingOpenAddForm) {
      setPendingOpenAddForm(false);
      setFormModalState({ open: true, mode: 'add', editing: null });
    }
  }

  function handleLogout() {
    setOwnerToken(null);
    setActiveView('gallery');
    setFormModalState({ open: false, mode: 'add', editing: null });
  }

  async function handleDeleteCertificate(cert: AdminCertificate) {
    if (!ownerToken) return;
    try {
      const res = await fetch(`/api/admin/certificates/${cert.certNumber}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${ownerToken}` },
      });

      if (res.status === 401) {
        handleLogout();
        setAuthModalOpen(true);
        return;
      }
      if (!res.ok) {
        showToast('error', t.errorGeneric);
        return;
      }

      showToast('success', t.successDeleted(cert.certNumber));
      await Promise.all([fetchPublicCertificates(), fetchAdminData(ownerToken)]);
    } catch {
      showToast('error', t.errorGeneric);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header
          t={t}
          language={language}
          onChangeLanguage={setLanguage}
          isOwner={Boolean(ownerToken)}
          activeView={activeView}
          onNavigateView={(view) => {
            setActiveView(view);
            if (view === 'dashboard' && ownerToken) {
              void fetchAdminData(ownerToken);
            }
          }}
          onAddCertificateClick={handleAddCertificateClick}
          onLogout={handleLogout}
          onLogoClick={() => {
            handleClearHighlight();
            setSearchQuery('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main className="flex-1">
          {activeView === 'dashboard' && ownerToken ? (
            <OwnerDashboard
              t={t}
              certificates={adminCertificates}
              stats={adminStats}
              loading={adminLoading}
              onAddNew={() => setFormModalState({ open: true, mode: 'add', editing: null })}
              onEdit={(cert) => setFormModalState({ open: true, mode: 'edit', editing: cert })}
              onDelete={handleDeleteCertificate}
              onBackToGallery={() => setActiveView('gallery')}
              onLogout={handleLogout}
            />
          ) : (
            <>
              <HeroSearchSection
                t={t}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filteredCount={filteredCertificates.length}
                totalCount={certificates.length}
                highlightedCertNumber={highlightedCertNumber}
                onClearHighlight={handleClearHighlight}
              />

              <section
                id="certificates-gallery"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
                      >
                        <div className="aspect-[4/5] bg-slate-100" />
                        <div className="p-5 space-y-3">
                          <div className="h-3 w-28 bg-slate-100 rounded" />
                          <div className="h-5 w-44 bg-slate-200 rounded" />
                          <div className="h-4 w-full bg-slate-100 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="max-w-md mx-auto text-center py-16 px-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                    <p className="text-base font-semibold text-slate-900 mb-3">
                      {t.loadErrorTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => void fetchPublicCertificates()}
                      className="h-10 px-5 rounded-xl bg-[#1348C4] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      <span>{t.retry}</span>
                    </button>
                  </div>
                ) : filteredCertificates.length === 0 ? (
                  <div className="max-w-md mx-auto text-center py-16 px-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                    <Award className="w-10 h-10 text-[#1348C4] mx-auto mb-3" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-slate-900 mb-1.5">
                      {searchQuery ? t.emptySearchTitle : t.emptyTitle}
                    </h2>
                    {searchQuery && (
                      <>
                        <p className="text-sm text-slate-600 mb-5">{t.emptySearchSubtitle}</p>
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="h-10 px-5 rounded-xl bg-[#1348C4] hover:bg-[#0F3A9E] text-white text-sm font-semibold cursor-pointer"
                        >
                          {t.clearSearch}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`grid gap-6 mx-auto ${
                      filteredCertificates.length === 1
                        ? 'grid-cols-1 max-w-md'
                        : filteredCertificates.length === 2
                          ? 'grid-cols-1 md:grid-cols-2 max-w-4xl'
                          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    }`}
                  >
                    {filteredCertificates.map((cert) => (
                      <CertificateCard
                        key={cert.id}
                        certificate={cert}
                        t={t}
                        isHighlighted={highlightedCertNumber === cert.certNumber}
                        onOpenLightbox={setLightboxCert}
                        onLike={handleLike}
                        onShare={handleShare}
                      />
                    ))}
                  </motion.div>
                )}
              </section>

              {/* Academy About Section */}
              <section
                id="about-academy"
                className="bg-[#F8FAFC] border-t border-slate-200/80 py-12 sm:py-14"
              >
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1348C4] text-[#F2B705] mb-4">
                    <Award className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2.5">
                    {t.aboutHeading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                    {t.aboutBody}
                  </p>
                </div>
              </section>
            </>
          )}
        </main>

        <footer className="bg-white border-t border-slate-200/80 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
            <span>© {new Date().getFullYear()} {t.footerRights}</span>
            <div className="flex items-center gap-4">
              <a
                href="mailto:info@kitaballahacademy.com"
                className="hover:text-[#1348C4] transition-colors"
                dir="ltr"
              >
                info@kitaballahacademy.com
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://wa.me/201119178692"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1348C4] transition-colors font-mono-num"
                dir="ltr"
              >
                +20 11 19178692
              </a>
            </div>
          </div>
        </footer>

        <ContactFab t={t} />

        <CertificateLightboxModal
          certificate={lightboxCert}
          t={t}
          onClose={() => setLightboxCert(null)}
          onLike={handleLike}
          onShare={handleShare}
        />

        <ShareModal certificate={shareCert} t={t} onClose={() => setShareCert(null)} />

        <OwnerAuthModal
          open={authModalOpen}
          t={t}
          onClose={() => {
            setAuthModalOpen(false);
            setPendingOpenAddForm(false);
          }}
          onAuthenticated={handleAuthenticated}
        />

        {ownerToken && (
          <CertificateFormModal
            open={formModalState.open}
            mode={formModalState.mode}
            nextCertNumber={adminStats.nextCertNumber}
            editingCertificate={formModalState.editing}
            ownerToken={ownerToken}
            t={t}
            onClose={() => setFormModalState({ open: false, mode: 'add', editing: null })}
            onSuccess={(msg) => {
              setFormModalState({ open: false, mode: 'add', editing: null });
              showToast('success', msg);
              void Promise.all([fetchPublicCertificates(), fetchAdminData(ownerToken)]);
            }}
            onUnauthorized={() => {
              handleLogout();
              setAuthModalOpen(true);
            }}
          />
        )}

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
