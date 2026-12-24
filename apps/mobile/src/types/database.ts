/** Ringkasan skema database (sumber: supabase/migrations). Perbarui setiap ada migration baru. */
type Table<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };

export type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  /** ISO (TTTT-BB-HH). Kosong pada akun lama sampai onboarding selesai. */
  birth_date: string | null;
  focus_areas: string[];
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentType = 'terms' | 'privacy';

/** Hasil fungsi database my_account(). */
export type AccountSummary = {
  age_group: 'child' | 'teen' | 'adult' | null;
  onboarded: boolean;
  /** Dokumen legal aktif yang belum disetujui pengguna. */
  pending_documents: DocumentType[];
  /** Hanya untuk menampilkan menu. Hak akses sebenarnya selalu diperiksa database. */
  permissions: string[];
};

type LegalDocument = {
  document_type: string;
  version: string;
  is_active: boolean;
  published_at: string;
};

type PolicyConsent = {
  id: number;
  user_id: string;
  document_type: string;
  version: string;
  accepted_at: string;
};

export type Database = {
  public: {
    Tables: {
      legal_documents: Table<LegalDocument, never, never>;
      policy_consents: Table<PolicyConsent, never, never>;
      profiles: Table<Profile, never, Partial<Pick<Profile, 'full_name' | 'phone' | 'focus_areas'>>>;
    };
    Views: Record<never, never>;
    Functions: {
      my_account: { Args: Record<never, never>; Returns: AccountSummary | null };
      complete_onboarding: {
        Args: { p_birth_date: string | null; p_focus_areas: string[]; p_terms_version: string | null; p_privacy_version: string | null };
        Returns: undefined;
      };
      delete_my_account: { Args: Record<never, never>; Returns: undefined };
      set_user_role: { Args: { p_user_id: string; p_role: string; p_granted: boolean }; Returns: undefined };
    };
  };
};
