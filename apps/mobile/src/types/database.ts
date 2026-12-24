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

export type ContentStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';
export type ContentType = 'article' | 'video' | 'audio';
export type Difficulty = 'dasar' | 'menengah' | 'lanjutan';

export type ContentFields = {
  category_key: string;
  content_type: ContentType;
  title: string;
  summary: string;
  body: string;
  media_url: string | null;
  difficulty: Difficulty;
  age_groups: ('teen' | 'adult')[];
  duration_minutes: number;
  sources: string[];
};
export type LearningContent = ContentFields & {
  id: string;
  status: ContentStatus;
  version: number;
  author_id: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
export type ContentReview = {
  id: number;
  content_id: string;
  content_version: number;
  reviewer_id: string | null;
  decision: 'approved' | 'rejected';
  note: string;
  created_at: string;
};
export type LearningProgress = {
  user_id: string;
  content_id: string;
  bookmarked: boolean;
  completed_at: string | null;
  last_opened_at: string;
};
export type HabitFields = { name: string; kind: 'worship' | 'good'; target_per_week: number };
export type Habit = HabitFields & { id: string; user_id: string; archived_at: string | null; created_at: string };
type HabitRecord = { habit_id: string; user_id: string; done_on: string };
export type ReflectionKind = 'daily' | 'weekly' | 'monthly' | 'gratitude';
export type ReflectionAnswers = { good_deed: string; improve: string; grateful: string; plan: string };
export type Reflection = ReflectionAnswers & { id: string; user_id: string; kind: ReflectionKind; entry_date: string; created_at: string; updated_at: string };
export type GoalPeriod = 'daily' | 'weekly' | 'monthly';
export type Goal = { id: string; user_id: string; title: string; period: GoalPeriod; target: number; archived_at: string | null; created_at: string };
type GoalProgress = { goal_id: string; user_id: string; period_start: string; amount: number };
export type RoleKey = 'content_editor' | 'content_reviewer' | 'admin' | 'super_admin';
export type RoleHolder = { id: string; full_name: string; roles: RoleKey[] };
export type ContentAction = 'submit' | 'approve' | 'reject' | 'publish' | 'archive' | 'revise';

export type Database = {
  public: {
    Tables: {
      legal_documents: Table<LegalDocument, never, never>;
      policy_consents: Table<PolicyConsent, never, never>;
      content_categories: Table<{ key: string; name: string; sort_order: number }, never, never>;
      learning_contents: Table<LearningContent, ContentFields, Partial<ContentFields>>;
      content_reviews: Table<ContentReview, never, never>;
      learning_progress: Table<LearningProgress, Partial<Omit<LearningProgress, 'user_id'>> & { content_id: string }, Partial<LearningProgress>>;
      habits: Table<Habit, HabitFields, Partial<HabitFields & { archived_at: string }>>;
      habit_records: Table<HabitRecord, { habit_id: string; done_on: string }, never>;
      reflections: Table<Reflection, ReflectionAnswers & { kind: ReflectionKind; entry_date: string }, ReflectionAnswers>;
      goals: Table<Goal, { title: string; period: GoalPeriod; target: number }, { title?: string; target?: number; archived_at?: string }>;
      goal_progress: Table<GoalProgress, Omit<GoalProgress, 'user_id'>, never>;
      profiles: Table<Profile, never, Partial<Pick<Profile, 'full_name' | 'phone' | 'focus_areas'>>>;
    };
    Views: Record<never, never>;
    Functions: {
      my_account: { Args: Record<never, never>; Returns: AccountSummary | null };
      complete_onboarding: {
        Args: { p_birth_date: string | null; p_focus_areas: string[]; p_terms_version: string | null; p_privacy_version: string | null };
        Returns: undefined;
      };
      change_content_status: { Args: { p_content_id: string; p_action: ContentAction; p_note: string | null }; Returns: undefined };
      find_user_for_role: { Args: { p_email: string }; Returns: RoleHolder | null };
      delete_my_account: { Args: Record<never, never>; Returns: undefined };
      set_user_role: { Args: { p_user_id: string; p_role: string; p_granted: boolean }; Returns: undefined };
    };
  };
};
