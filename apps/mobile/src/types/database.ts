/** Ringkasan skema database (sumber: supabase/migrations). Perbarui setiap ada migration baru. */
type Table<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };

export type Profile = {
  id: string;
  role: string;
  full_name: string;
  phone: string;
  created_at: string;
  updated_at: string;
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
      profiles: Table<Profile, never, Partial<Pick<Profile, 'full_name' | 'phone'>>>;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};
