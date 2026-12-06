import { Hash, Upload, X } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { AdminCertificate } from '../types';
import { validateCertificateInput } from '../lib/certificates';
import type { TranslationDictionary } from '../lib/i18n';

interface CertificateFormModalProps {
  open: boolean;
  mode: 'add' | 'edit';
  nextCertNumber: number;
  editingCertificate: AdminCertificate | null;
  ownerToken: string;
  t: TranslationDictionary;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onUnauthorized: () => void;
}

export function CertificateFormModal({
  open,
  mode,
  nextCertNumber,
  editingCertificate,
  ownerToken,
  t,
  onClose,
  onSuccess,
  onUnauthorized,
}: CertificateFormModalProps) {
  const [studentName, setStudentName] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setImageFile(null);

    if (mode === 'edit' && editingCertificate) {
      setStudentName(editingCertificate.studentName);
      setDescription(editingCertificate.description);
      setPreviewUrl(editingCertificate.imageUrl);
    } else {
      setStudentName('');
      setDescription('');
      setPreviewUrl(null);
    }
  }, [open, mode, editingCertificate]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const hasImage = mode === 'edit' ? Boolean(previewUrl || imageFile) : Boolean(imageFile);
    const validationError = validateCertificateInput({
      studentName,
      description,
      hasImage,
    });

    if (validationError === 'STUDENT_NAME_REQUIRED') {
      setError(t.errorStudentRequired);
      return;
    }
    if (validationError === 'DESCRIPTION_REQUIRED') {
      setError(t.errorDescriptionRequired);
      return;
    }
    if (validationError === 'IMAGE_REQUIRED') {
      setError(t.errorImageRequired);
      return;
    }

    const formData = new FormData();
    formData.append('studentName', studentName.trim());
    formData.append('description', description.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      const url =
        mode === 'edit' && editingCertificate
          ? `/api/admin/certificates/${editingCertificate.certNumber}`
          : '/api/admin/certificates';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${ownerToken}`,
        },
        body: formData,
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await res.json()) as {
        certificate?: AdminCertificate;
        error?: string;
      };

      if (!res.ok || !data.certificate) {
        setError(t.errorGeneric);
        return;
      }

      const msg =
        mode === 'edit'
          ? t.successUpdated(data.certificate.certNumber)
          : t.successAdded(data.certificate.certNumber);
      onSuccess(msg);
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  const displayNumber =
    mode === 'edit' && editingCertificate ? editingCertificate.certNumber : nextCertNumber;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="certificate-form-title" className="text-lg font-bold text-slate-900">
            {mode === 'edit' && editingCertificate
              ? t.editFormTitle(editingCertificate.certNumber)
              : t.addFormTitle}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Read-only Automatic Certificate Number */}
          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F4F7FF] border border-[#1348C4]/20">
            <div className="flex items-center gap-2.5">
              <Hash className="w-4 h-4 text-[#1348C4] shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold text-slate-800">{t.autoNumberLabel}</div>
                <div className="text-xs text-slate-500">{t.autoNumberHint}</div>
              </div>
            </div>
            <span className="font-mono-num text-base font-bold text-[#1348C4] shrink-0">
              #{displayNumber}
            </span>
          </div>

          <div>
            <label
              htmlFor="cert-student-name-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.studentNameField}
            </label>
            <input
              id="cert-student-name-input"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder={t.studentNamePlaceholder}
              maxLength={160}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1348C4] focus:ring-2 focus:ring-[#1348C4]/15"
            />
          </div>

          <div>
            <label
              htmlFor="cert-description-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.descriptionField}
            </label>
            <textarea
              id="cert-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.descriptionPlaceholder}
              maxLength={1000}
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1348C4] focus:ring-2 focus:ring-[#1348C4]/15 resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="cert-image-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {mode === 'edit' ? t.replaceImageField : t.certificateImageField}
            </label>
            <label
              htmlFor="cert-image-input"
              className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#1348C4] bg-slate-50/70 hover:bg-[#F4F7FF]/50 transition-colors cursor-pointer"
            >
              {previewUrl ? (
                <div className="flex items-center gap-4 w-full">
                  <img
                    src={previewUrl}
                    alt={studentName || 'Certificate preview'}
                    className="w-16 h-20 object-contain rounded-lg bg-white border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1348C4] truncate">
                      {imageFile ? imageFile.name : t.uploadPrompt}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{t.uploadHint}</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <Upload className="w-6 h-6 text-[#1348C4] mx-auto mb-2" aria-hidden="true" />
                  <div className="text-sm font-semibold text-slate-800">{t.uploadPrompt}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{t.uploadHint}</div>
                </div>
              )}
              <input
                id="cert-image-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {error && (
            <div
              role="alert"
              className="text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-5 rounded-xl bg-[#1348C4] hover:bg-[#0F3A9E] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              {submitting
                ? t.saving
                : mode === 'edit'
                  ? t.updateCertificate
                  : t.saveCertificate}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
