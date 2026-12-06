import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  LogOut,
  Pencil,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { AdminCertificate, AdminStats } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface OwnerDashboardProps {
  t: TranslationDictionary;
  certificates: AdminCertificate[];
  stats: AdminStats;
  loading: boolean;
  onAddNew: () => void;
  onEdit: (cert: AdminCertificate) => void;
  onDelete: (cert: AdminCertificate) => Promise<void>;
  onBackToGallery: () => void;
  onLogout: () => void;
}

export function OwnerDashboard({
  t,
  certificates,
  stats,
  loading,
  onAddNew,
  onEdit,
  onDelete,
  onBackToGallery,
  onLogout,
}: OwnerDashboardProps) {
  const [confirmDeleteCert, setConfirmDeleteCert] = useState<AdminCertificate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const BackArrow = t.dir === 'rtl' ? ArrowRight : ArrowLeft;

  async function handleConfirmDelete() {
    if (!confirmDeleteCert || deleting) return;
    setDeleting(true);
    try {
      await onDelete(confirmDeleteCert);
      setConfirmDeleteCert(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.dashboardTitle}</h1>
          <p className="text-sm text-slate-600 mt-1">{t.dashboardSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToGallery}
            className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <BackArrow className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToGallery}</span>
          </button>

          <button
            type="button"
            onClick={onAddNew}
            className="h-10 px-4 rounded-xl bg-[#1348C4] hover:bg-[#0F3A9E] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addCertificate}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="h-10 px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.logoutButton}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>{t.statTotalCertificates}</span>
            <Award className="w-4 h-4 text-[#1348C4]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-num">
            {stats.totalCertificates}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>{t.statTotalLikes}</span>
            <Heart className="w-4 h-4 text-[#D99B00]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-num">
            {stats.totalLikes}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span>{t.statTotalShares}</span>
            <Share2 className="w-4 h-4 text-[#1348C4]" aria-hidden="true" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono-num">
            {stats.totalShares}
          </div>
        </div>

        <div className="bg-[#F4F7FF] rounded-2xl border border-[#1348C4]/20 p-5">
          <div className="text-xs font-semibold text-[#0F3A9E] mb-2">{t.statNextNumber}</div>
          <div className="text-2xl sm:text-3xl font-bold text-[#1348C4] font-mono-num">
            #{stats.nextCertNumber}
          </div>
        </div>
      </div>

      {/* Certificates Management Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">{t.loadingCertificates}</div>
        ) : certificates.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold text-slate-800 mb-3">{t.emptyTitle}</p>
            <button
              type="button"
              onClick={onAddNew}
              className="h-10 px-5 rounded-xl bg-[#1348C4] text-white text-sm font-semibold cursor-pointer"
            >
              {t.addCertificate}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4 text-start whitespace-nowrap">{t.tableNumber}</th>
                  <th className="py-3.5 px-4 text-start whitespace-nowrap">{t.tableStudent}</th>
                  <th className="py-3.5 px-4 text-start hidden md:table-cell">
                    {t.tableDescription}
                  </th>
                  <th className="py-3.5 px-4 text-end whitespace-nowrap">{t.tableLikes}</th>
                  <th className="py-3.5 px-4 text-end whitespace-nowrap">{t.tableShares}</th>
                  <th className="py-3.5 px-4 text-end whitespace-nowrap">{t.tableActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono-num font-bold text-[#1348C4] whitespace-nowrap">
                      #{cert.certNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[160px]">
                        <img
                          src={cert.imageUrl}
                          alt={cert.studentName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-12 object-contain rounded-md bg-slate-50 border border-slate-200 shrink-0"
                        />
                        <span className="font-semibold text-slate-900">{cert.studentName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-md hidden md:table-cell">
                      <p className="line-clamp-2">{cert.description}</p>
                    </td>
                    <td className="py-3.5 px-4 text-end font-mono-num font-semibold text-slate-800 whitespace-nowrap">
                      {cert.likesCount}
                    </td>
                    <td className="py-3.5 px-4 text-end font-mono-num font-semibold text-slate-800 whitespace-nowrap">
                      {cert.sharesCount}
                    </td>
                    <td className="py-3.5 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(cert)}
                          aria-label={`${t.editAction} ${cert.studentName} #${cert.certNumber}`}
                          className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#EFF4FF] hover:text-[#1348C4] hover:border-[#1348C4]/30 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.editAction}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCert(cert)}
                          aria-label={`${t.deleteAction} ${cert.studentName} #${cert.certNumber}`}
                          className="h-9 px-3 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-600 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.deleteAction}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteCert && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          aria-describedby="delete-confirm-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-4">
            <h3 id="delete-confirm-title" className="text-lg font-bold text-slate-900">
              {t.deleteConfirmTitle(confirmDeleteCert.certNumber)}
            </h3>
            <p id="delete-confirm-desc" className="text-sm text-slate-600 leading-relaxed">
              {t.deleteConfirmMessage(confirmDeleteCert.studentName)}
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteCert(null)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {deleting ? t.deleting : t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
