import type { LanguageCode } from '../types';

export interface TranslationDictionary {
  dir: 'ltr' | 'rtl';
  academyName: string;
  navGallery: string;
  navAbout: string;
  navDashboard: string;
  addCertificate: string;
  menuLabel: string;
  languageSectionTitle: string;
  languages: Record<LanguageCode, string>;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  showingCount: (count: number, total: number) => string;
  certificateLabel: string;
  studentLabel: string;
  viewFullCertificate: string;
  likeButton: string;
  likedButton: string;
  alreadyLikedMessage: string;
  likeError: string;
  shareButton: string;
  shareModalTitle: string;
  shareLinkLabel: string;
  copyLink: string;
  copiedLink: string;
  shareViaDevice: string;
  close: string;
  emptyTitle: string;
  emptySearchTitle: string;
  emptySearchSubtitle: string;
  loadingCertificates: string;
  loadErrorTitle: string;
  retry: string;
  sharedHighlightNotice: (certNumber: number) => string;
  viewAllCertificates: string;
  contactToggleLabel: string;
  contactWhatsapp: string;
  contactEmail: string;
  // Owner Auth Modal
  ownerAuthTitle: string;
  ownerAuthPrompt: string;
  ownerClaimTitle: string;
  ownerClaimPrompt: string;
  ownerClaimHint: string;
  passcodeLabel: string;
  passcodePlaceholder: string;
  confirmPasscodeLabel: string;
  confirmPasscodePlaceholder: string;
  loginButton: string;
  claimButton: string;
  loggingIn: string;
  logoutButton: string;
  invalidPasscode: string;
  passcodeMismatch: string;
  passcodeTooShort: string;
  // Owner Dashboard & Forms
  dashboardTitle: string;
  dashboardSubtitle: string;
  backToGallery: string;
  statTotalCertificates: string;
  statTotalLikes: string;
  statTotalShares: string;
  statNextNumber: string;
  addFormTitle: string;
  editFormTitle: (certNumber: number) => string;
  autoNumberLabel: string;
  autoNumberHint: string;
  studentNameField: string;
  studentNamePlaceholder: string;
  descriptionField: string;
  descriptionPlaceholder: string;
  certificateImageField: string;
  replaceImageField: string;
  uploadPrompt: string;
  uploadHint: string;
  saveCertificate: string;
  updateCertificate: string;
  saving: string;
  cancel: string;
  editAction: string;
  deleteAction: string;
  tableNumber: string;
  tableStudent: string;
  tableDescription: string;
  tableLikes: string;
  tableShares: string;
  tableActions: string;
  deleteConfirmTitle: (certNumber: number) => string;
  deleteConfirmMessage: (studentName: string) => string;
  confirmDelete: string;
  deleting: string;
  // Feedback messages
  successAdded: (certNumber: number) => string;
  successUpdated: (certNumber: number) => string;
  successDeleted: (certNumber: number) => string;
  errorStudentRequired: string;
  errorDescriptionRequired: string;
  errorImageRequired: string;
  errorGeneric: string;
  aboutHeading: string;
  aboutBody: string;
  footerRights: string;
}

export const translations: Record<LanguageCode, TranslationDictionary> = {
  en: {
    dir: 'ltr',
    academyName: 'Kitaballah Academy',
    navGallery: 'Certificates',
    navAbout: 'About Academy',
    navDashboard: 'Owner Dashboard',
    addCertificate: 'Add Certificate',
    menuLabel: 'Open menu',
    languageSectionTitle: 'Language',
    languages: {
      en: 'English',
      ar: 'العربية',
      fa: 'فارسی',
    },
    heroKicker: 'Official Student Recognition',
    heroTitle: 'Student Achievement Certificates',
    heroSubtitle:
      'Verified Quran memorization and academic appreciation awards presented by Kitaballah Academy.',
    searchPlaceholder: 'Search by student name or certificate number (e.g. Mohammed or 1)...',
    searchLabel: 'Search certificates',
    clearSearch: 'Clear search',
    showingCount: (count, total) =>
      count === total ? `${total} certificates` : `Showing ${count} of ${total} certificates`,
    certificateLabel: 'Certificate',
    studentLabel: 'Student',
    viewFullCertificate: 'Enlarge certificate',
    likeButton: 'Like',
    likedButton: 'Liked',
    alreadyLikedMessage: 'You have already liked this certificate.',
    likeError: 'Could not record like. Please try again.',
    shareButton: 'Share',
    shareModalTitle: 'Share Certificate',
    shareLinkLabel: 'Direct certificate link',
    copyLink: 'Copy link',
    copiedLink: 'Link copied',
    shareViaDevice: 'Share now',
    close: 'Close',
    emptyTitle: 'No certificates published yet',
    emptySearchTitle: 'No matching certificates found',
    emptySearchSubtitle: 'Try searching with a different student name or certificate number.',
    loadingCertificates: 'Loading certificates...',
    loadErrorTitle: 'Unable to load certificates',
    retry: 'Try again',
    sharedHighlightNotice: (certNumber) => `Viewing shared certificate #${certNumber}`,
    viewAllCertificates: 'Show all certificates',
    contactToggleLabel: 'Contact Kitaballah Academy',
    contactWhatsapp: 'WhatsApp',
    contactEmail: 'Email',
    ownerAuthTitle: 'Academy Owner Verification',
    ownerAuthPrompt: 'Please verify that you are the academy owner.',
    ownerClaimTitle: 'Set Academy Owner Passcode',
    ownerClaimPrompt: 'Please verify that you are the academy owner by claiming the owner passcode for this installation.',
    ownerClaimHint: 'First-time setup: enter your owner passcode once to lock and protect the management dashboard.',
    passcodeLabel: 'Owner passcode',
    passcodePlaceholder: 'Enter passcode',
    confirmPasscodeLabel: 'Confirm passcode',
    confirmPasscodePlaceholder: 'Re-enter passcode',
    loginButton: 'Log In',
    claimButton: 'Save & Log In',
    loggingIn: 'Verifying...',
    logoutButton: 'Sign Out',
    invalidPasscode: 'Incorrect passcode. Please try again.',
    passcodeMismatch: 'Passcodes do not match.',
    passcodeTooShort: 'Passcode must be at least 6 characters.',
    dashboardTitle: 'Academy Owner Dashboard',
    dashboardSubtitle: 'Manage student certificates and review engagement statistics.',
    backToGallery: 'Back to Gallery',
    statTotalCertificates: 'Total Certificates',
    statTotalLikes: 'Total Likes',
    statTotalShares: 'Total Shares',
    statNextNumber: 'Next Auto Number',
    addFormTitle: 'Add New Certificate',
    editFormTitle: (certNumber) => `Edit Certificate #${certNumber}`,
    autoNumberLabel: 'Automatic Certificate Number',
    autoNumberHint: 'Assigned automatically and never reused after deletion.',
    studentNameField: 'Student Name',
    studentNamePlaceholder: 'Enter full student name',
    descriptionField: 'Certificate Description',
    descriptionPlaceholder: 'Describe the student achievement or Quran memorization milestone...',
    certificateImageField: 'Certificate Image',
    replaceImageField: 'Replace Certificate Image (optional)',
    uploadPrompt: 'Choose an image from your device',
    uploadHint: 'PNG, JPG, or WEBP up to 8 MB',
    saveCertificate: 'Publish Certificate',
    updateCertificate: 'Save Changes',
    saving: 'Saving...',
    cancel: 'Cancel',
    editAction: 'Edit',
    deleteAction: 'Delete',
    tableNumber: 'No.',
    tableStudent: 'Student',
    tableDescription: 'Description',
    tableLikes: 'Likes',
    tableShares: 'Shares',
    tableActions: 'Actions',
    deleteConfirmTitle: (certNumber) => `Delete Certificate #${certNumber}?`,
    deleteConfirmMessage: (studentName) =>
      `Are you sure you want to permanently delete the certificate for ${studentName}? This certificate number will not be reused.`,
    confirmDelete: 'Delete Certificate',
    deleting: 'Deleting...',
    successAdded: (certNumber) => `Certificate #${certNumber} published successfully.`,
    successUpdated: (certNumber) => `Certificate #${certNumber} updated successfully.`,
    successDeleted: (certNumber) => `Certificate #${certNumber} deleted permanently.`,
    errorStudentRequired: 'Please enter the student name.',
    errorDescriptionRequired: 'Please enter a certificate description.',
    errorImageRequired: 'Please upload a certificate image.',
    errorGeneric: 'An unexpected error occurred. Please try again.',
    aboutHeading: 'Kitaballah Academy',
    aboutBody:
      'Dedicated to nurturing excellence in Quran memorization, recitation, and Islamic studies through personalized instruction and recognized student achievement.',
    footerRights: 'Kitaballah Academy. All certificates verified.',
  },
  ar: {
    dir: 'rtl',
    academyName: 'أكاديمية كتاب الله',
    navGallery: 'الشهادات',
    navAbout: 'عن الأكاديمية',
    navDashboard: 'لوحة التحكم',
    addCertificate: 'إضافة شهادة',
    menuLabel: 'فتح القائمة',
    languageSectionTitle: 'اللغة',
    languages: {
      en: 'English',
      ar: 'العربية',
      fa: 'فارسی',
    },
    heroKicker: 'تقدير إنجازات الطلاب',
    heroTitle: 'معرض شهادات طلاب أكاديمية كتاب الله',
    heroSubtitle:
      'شهادات تقدير وتميّز معتمدة لطلاب حفظ القرآن الكريم والعلوم الشرعية في أكاديمية كتاب الله.',
    searchPlaceholder: 'ابحث باسم الطالب أو رقم الشهادة (مثال: محمد أو 1)...',
    searchLabel: 'البحث عن الشهادات',
    clearSearch: 'مسح البحث',
    showingCount: (count, total) =>
      count === total ? `${total} شهادة` : `عرض ${count} من أصل ${total} شهادة`,
    certificateLabel: 'شهادة رقم',
    studentLabel: 'الطالب',
    viewFullCertificate: 'تكبير الشهادة',
    likeButton: 'إعجاب',
    likedButton: 'تم الإعجاب',
    alreadyLikedMessage: 'لقد قمت بالإعجاب بهذه الشهادة مسبقاً.',
    likeError: 'تعذر تسجيل الإعجاب، يرجى المحاولة مرة أخرى.',
    shareButton: 'مشاركة',
    shareModalTitle: 'مشاركة الشهادة',
    shareLinkLabel: 'رابط الشهادة المباشر',
    copyLink: 'نسخ الرابط',
    copiedLink: 'تم نسخ الرابط',
    shareViaDevice: 'مشاركة الآن',
    close: 'إغلاق',
    emptyTitle: 'لا توجد شهادات مضافة حالياً',
    emptySearchTitle: 'لا توجد شهادات مطابقة لبحثك',
    emptySearchSubtitle: 'جرّب البحث باسم طالب آخر أو برقم شهادة مختلف.',
    loadingCertificates: 'جارٍ تحميل الشهادات...',
    loadErrorTitle: 'تعذر تحميل الشهادات',
    retry: 'إعادة المحاولة',
    sharedHighlightNotice: (certNumber) => `عرض الشهادة المشاركة رقم #${certNumber}`,
    viewAllCertificates: 'عرض جميع الشهادات',
    contactToggleLabel: 'التواصل مع أكاديمية كتاب الله',
    contactWhatsapp: 'واتساب',
    contactEmail: 'البريد الإلكتروني',
    ownerAuthTitle: 'التحقق من صاحب الأكاديمية',
    ownerAuthPrompt: 'يرجى إثبات أنك صاحب الأكاديمية.',
    ownerClaimTitle: 'تفعيل رمز مرور صاحب الأكاديمية',
    ownerClaimPrompt: 'يرجى إثبات أنك صاحب الأكاديمية وتعيين رمز المرور الخاص بالإدارة.',
    ownerClaimHint: 'إعداد لمرة واحدة: أدخل رمز المرور لحماية لوحة التحكم ومنع الوصول غير المصرح به.',
    passcodeLabel: 'رمز المرور',
    passcodePlaceholder: 'أدخل رمز المرور',
    confirmPasscodeLabel: 'تأكيد رمز المرور',
    confirmPasscodePlaceholder: 'أعد إدخال رمز المرور',
    loginButton: 'تسجيل الدخول',
    claimButton: 'حفظ وتسجيل الدخول',
    loggingIn: 'جارٍ التحقق...',
    logoutButton: 'تسجيل الخروج',
    invalidPasscode: 'رمز المرور غير صحيح. يرجى المحاولة مرة أخرى.',
    passcodeMismatch: 'رمزا المرور غير متطابقين.',
    passcodeTooShort: 'يجب أن يكون رمز المرور 6 أحرف على الأقل.',
    dashboardTitle: 'لوحة تحكم صاحب الأكاديمية',
    dashboardSubtitle: 'إدارة شهادات الطلاب ومتابعة إحصائيات الإعجابات والمشاركات.',
    backToGallery: 'العودة إلى المعرض',
    statTotalCertificates: 'إجمالي الشهادات',
    statTotalLikes: 'إجمالي الإعجابات',
    statTotalShares: 'إجمالي المشاركات',
    statNextNumber: 'الرقم التلقائي التالي',
    addFormTitle: 'إضافة شهادة جديدة',
    editFormTitle: (certNumber) => `تعديل الشهادة رقم #${certNumber}`,
    autoNumberLabel: 'رقم الشهادة التلقائي',
    autoNumberHint: 'يتم إنشاؤه تلقائياً ولا يتكرر أبداً حتى بعد الحذف.',
    studentNameField: 'اسم الطالب',
    studentNamePlaceholder: 'أدخل اسم الطالب كاملاً',
    descriptionField: 'وصف الشهادة',
    descriptionPlaceholder: 'اكتب وصفاً مختصراً لإنجاز الطالب أو السور المحفوظة...',
    certificateImageField: 'صورة الشهادة',
    replaceImageField: 'استبدال صورة الشهادة (اختياري)',
    uploadPrompt: 'اختر صورة الشهادة من جهازك',
    uploadHint: 'PNG أو JPG أو WEBP بحد أقصى 8 ميجابايت',
    saveCertificate: 'حفظ ونشر الشهادة',
    updateCertificate: 'حفظ التعديلات',
    saving: 'جارٍ الحفظ...',
    cancel: 'إلغاء',
    editAction: 'تعديل',
    deleteAction: 'حذف',
    tableNumber: 'الرقم',
    tableStudent: 'اسم الطالب',
    tableDescription: 'الوصف',
    tableLikes: 'الإعجابات',
    tableShares: 'المشاركات',
    tableActions: 'الإجراءات',
    deleteConfirmTitle: (certNumber) => `هل تريد حذف الشهادة رقم #${certNumber}؟`,
    deleteConfirmMessage: (studentName) =>
      `هل أنت متأكد من حذف شهادة الطالب "${studentName}" نهائياً؟ لن يتم إعادة استخدام هذا الرقم لاحقاً.`,
    confirmDelete: 'تأكيد الحذف',
    deleting: 'جارٍ الحذف...',
    successAdded: (certNumber) => `تمت إضافة الشهادة رقم #${certNumber} بنجاح.`,
    successUpdated: (certNumber) => `تم تحديث الشهادة رقم #${certNumber} بنجاح.`,
    successDeleted: (certNumber) => `تم حذف الشهادة رقم #${certNumber} نهائياً.`,
    errorStudentRequired: 'يرجى إدخال اسم الطالب.',
    errorDescriptionRequired: 'يرجى إدخال وصف الشهادة.',
    errorImageRequired: 'يرجى رفع صورة الشهادة.',
    errorGeneric: 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.',
    aboutHeading: 'أكاديمية كتاب الله',
    aboutBody:
      'مؤسسة تعليمية متخصصة في تحفيظ القرآن الكريم وتجويده وتكريم الطلاب المتفوقين بشهادات تقدير موثقة.',
    footerRights: 'أكاديمية كتاب الله. جميع الشهادات محفوظة وموثقة.',
  },
  fa: {
    dir: 'rtl',
    academyName: 'آکادمی کتاب الله',
    navGallery: 'گواهینامه‌ها',
    navAbout: 'درباره آکادمی',
    navDashboard: 'پنل مدیریت',
    addCertificate: 'افزودن گواهینامه',
    menuLabel: 'باز کردن منو',
    languageSectionTitle: 'زبان',
    languages: {
      en: 'English',
      ar: 'العربية',
      fa: 'فارسی',
    },
    heroKicker: 'تقدیر از دستاوردهای دانش‌آموزان',
    heroTitle: 'گواهینامه‌های افتخار آکادمی کتاب الله',
    heroSubtitle:
      'نمایشگاه رسمی گواهینامه‌های حفظ قرآن کریم و تقدیرنامه‌های آموزشی آکادمی کتاب الله.',
    searchPlaceholder: 'جستجو با نام دانش‌آموز یا شماره گواهینامه (مثلاً محمد یا 1)...',
    searchLabel: 'جستجوی گواهینامه‌ها',
    clearSearch: 'پاک کردن جستجو',
    showingCount: (count, total) =>
      count === total ? `${total} گواهینامه` : `نمایش ${count} از ${total} گواهینامه`,
    certificateLabel: 'گواهینامه شماره',
    studentLabel: 'دانش‌آموز',
    viewFullCertificate: 'بزرگ‌نمایی گواهینامه',
    likeButton: 'پسندیدن',
    likedButton: 'پسندیده شد',
    alreadyLikedMessage: 'شما قبلاً این گواهینامه را پسندیده‌اید.',
    likeError: 'ثبت پسندیدن انجام نشد. لطفاً دوباره تلاش کنید.',
    shareButton: 'اشتراک‌گذاری',
    shareModalTitle: 'اشتراک‌گذاری گواهینامه',
    shareLinkLabel: 'لینک مستقیم گواهینامه',
    copyLink: 'کپی لینک',
    copiedLink: 'لینک کپی شد',
    shareViaDevice: 'اشتراک‌گذاری',
    close: 'بستن',
    emptyTitle: 'هنوز گواهینامه‌ای ثبت نشده است',
    emptySearchTitle: 'گواهینامه منطبقی یافت نشد',
    emptySearchSubtitle: 'لطفاً با نام دانش‌آموز یا شماره گواهینامه دیگری جستجو کنید.',
    loadingCertificates: 'در حال بارگذاری گواهینامه‌ها...',
    loadErrorTitle: 'خطا در بارگذاری گواهینامه‌ها',
    retry: 'تلاش مجدد',
    sharedHighlightNotice: (certNumber) => `نمایش گواهینامه اشتراک‌گذاری‌شده شماره #${certNumber}`,
    viewAllCertificates: 'نمایش همه گواهینامه‌ها',
    contactToggleLabel: 'تماس با آکادمی کتاب الله',
    contactWhatsapp: 'واتساپ',
    contactEmail: 'ایمیل',
    ownerAuthTitle: 'تأیید مالک آکادمی',
    ownerAuthPrompt: 'لطفاً تأیید کنید که مالک آکادمی هستید.',
    ownerClaimTitle: 'تنظیم رمز عبور مالک آکادمی',
    ownerClaimPrompt: 'لطفاً برای تأیید مالکیت آکادمی، رمز عبور مدیریت را ثبت کنید.',
    ownerClaimHint: 'تنظیم اولیه: رمز عبور را یک بار وارد کنید تا پنل مدیریت محافظت شود.',
    passcodeLabel: 'رمز عبور',
    passcodePlaceholder: 'رمز عبور را وارد کنید',
    confirmPasscodeLabel: 'تأیید رمز عبور',
    confirmPasscodePlaceholder: 'رمز عبور را دوباره وارد کنید',
    loginButton: 'ورود',
    claimButton: 'ذخیره و ورود',
    loggingIn: 'در حال بررسی...',
    logoutButton: 'خروج',
    invalidPasscode: 'رمز عبور نادرست است. لطفاً دوباره تلاش کنید.',
    passcodeMismatch: 'رمزهای عبور یکسان نیستند.',
    passcodeTooShort: 'رمز عبور باید حداقل ۶ کاراکتر باشد.',
    dashboardTitle: 'پنل مدیریت مالک آکادمی',
    dashboardSubtitle: 'مدیریت گواهینامه‌های دانش‌آموزان و مشاهده آمار پسندها و اشتراک‌گذاری‌ها.',
    backToGallery: 'بازگشت به گالری',
    statTotalCertificates: 'کل گواهینامه‌ها',
    statTotalLikes: 'مجموع پسندها',
    statTotalShares: 'مجموع اشتراک‌گذاری‌ها',
    statNextNumber: 'شماره خودکار بعدی',
    addFormTitle: 'افزودن گواهینامه جدید',
    editFormTitle: (certNumber) => `ویرایش گواهینامه شماره #${certNumber}`,
    autoNumberLabel: 'شماره خودکار گواهینامه',
    autoNumberHint: 'به‌صورت خودکار اختصاص می‌یابد و پس از حذف نیز تکرار نمی‌شود.',
    studentNameField: 'نام دانش‌آموز',
    studentNamePlaceholder: 'نام کامل دانش‌آموز را وارد کنید',
    descriptionField: 'توضیحات گواهینامه',
    descriptionPlaceholder: 'دستاورد دانش‌آموز یا بخش‌های حفظ‌شده قرآن را بنویسید...',
    certificateImageField: 'تصویر گواهینامه',
    replaceImageField: 'جایگزینی تصویر گواهینامه (اختیاری)',
    uploadPrompt: 'تصویر گواهینامه را از دستگاه خود انتخاب کنید',
    uploadHint: 'فرمت‌های PNG، JPG یا WEBP تا ۸ مگابایت',
    saveCertificate: 'ثبت و انتشار گواهینامه',
    updateCertificate: 'ذخیره تغییرات',
    saving: 'در حال ذخیره...',
    cancel: 'انصراف',
    editAction: 'ویرایش',
    deleteAction: 'حذف',
    tableNumber: 'شماره',
    tableStudent: 'نام دانش‌آموز',
    tableDescription: 'توضیحات',
    tableLikes: 'پسندها',
    tableShares: 'اشتراک‌ها',
    tableActions: 'عملیات',
    deleteConfirmTitle: (certNumber) => `حذف گواهینامه شماره #${certNumber}؟`,
    deleteConfirmMessage: (studentName) =>
      `آیا از حذف دائمی گواهینامه «${studentName}» مطمئن هستید؟ این شماره گواهینامه دوباره استفاده نخواهد شد.`,
    confirmDelete: 'تأیید حذف',
    deleting: 'در حال حذف...',
    successAdded: (certNumber) => `گواهینامه شماره #${certNumber} با موفقیت منتشر شد.`,
    successUpdated: (certNumber) => `گواهینامه شماره #${certNumber} با موفقیت به‌روزرسانی شد.`,
    successDeleted: (certNumber) => `گواهینامه شماره #${certNumber} به‌صورت دائمی حذف شد.`,
    errorStudentRequired: 'لطفاً نام دانش‌آموز را وارد کنید.',
    errorDescriptionRequired: 'لطفاً توضیحات گواهینامه را وارد کنید.',
    errorImageRequired: 'لطفاً تصویر گواهینامه را بارگذاری کنید.',
    errorGeneric: 'خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.',
    aboutHeading: 'آکادمی کتاب الله',
    aboutBody:
      'مرکز تخصصی آموزش و حفظ قرآن کریم که دستاوردهای درخشان دانش‌آموزان را با گواهینامه‌های رسمی گرامی می‌دارد.',
    footerRights: 'آکادمی کتاب الله. تمامی گواهینامه‌ها معتبر و ثبت‌شده هستند.',
  },
};
