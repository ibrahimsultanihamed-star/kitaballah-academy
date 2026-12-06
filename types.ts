export type LanguageCode = 'en' | 'ar' | 'fa';

export interface PublicCertificate {
  id: number;
  certNumber: number;
  studentName: string;
  description: string;
  imageUrl: string;
  liked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCertificate extends PublicCertificate {
  likesCount: number;
  sharesCount: number;
}

export interface AdminStats {
  totalCertificates: number;
  totalLikes: number;
  totalShares: number;
  nextCertNumber: number;
}

export type AuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AuthStatusResponse {
  authenticated: boolean;
  mode: AuthMode;
}
