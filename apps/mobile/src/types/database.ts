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
  /** Remaja yang izin orang tuanya dicabut. */
  access_paused: boolean;
  /** Ditangguhkan pengelola. */
  suspended: boolean;
  is_parent: boolean;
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
  question_count: number;
  version: number;
  author_id: string | null;
  reviewer_id: string | null;
  reviewed_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
export type Collection = 'learning' | 'story' | 'lifestyle' | 'growth' | 'parenting';
export type ContentCategory = { key: string; name: string; sort_order: number; collection: Collection };
/** `correct_index` dimulai dari 1. Hanya dikirim ke tim konten dan setelah kuis dijawab. */
export type QuizQuestion = { content_id: string; position: number; question: string; options: string[]; correct_index: number; explanation: string };
export type QuizResult = { score: number; total: number; review: Pick<QuizQuestion, 'position' | 'correct_index' | 'explanation'>[] };
type QuizAttempt = { id: string; user_id: string; content_id: string; content_version: number; score: number; total: number; created_at: string };
export type ActivityCategory = 'family' | 'speech' | 'responsibility' | 'learning' | 'cleanliness' | 'friendship' | 'worship' | 'social';
export type ActivityStatus = 'draft' | 'published' | 'archived';
export type ActivityFields = {
  title: string;
  description: string;
  category: ActivityCategory;
  period: 'daily' | 'weekly';
  age_groups: ('teen' | 'adult')[];
  status: ActivityStatus;
  starts_on: string | null;
  ends_on: string | null;
};
export type Activity = ActivityFields & { id: string; created_at: string; updated_at: string };
type ActivityCompletion = { user_id: string; activity_id: string; period_start: string; created_at: string };
export type Metric = 'lessons' | 'quizzes' | 'missions' | 'habits' | 'reflections';
export type BadgeFields = { name: string; description: string; metric: Metric; threshold: number; is_active: boolean };
export type Badge = BadgeFields & { id: string; created_at: string };
export type AchievementLevel = { level: number; name: string; min_steps: number };
export type MilestoneFields = { title: string; note: string; reached_on: string };
export type Milestone = MilestoneFields & { id: string; user_id: string; created_at: string };
export type WeeklyStats = { week_start: string } & Record<Exclude<Metric, 'quizzes'>, number>;
export type Relation = 'father' | 'mother' | 'guardian';
export type Child = {
  id: string;
  user_id: string | null;
  name: string;
  age_group: 'child' | 'teen' | 'adult';
  /** Kolom berikut null bila tidak boleh dilihat. */
  birth_date: string | null;
  access_active: boolean | null;
  share_learning: boolean | null;
  share_activity: boolean | null;
  invited_until: string | null;
};
export type Family = {
  id: string;
  name: string;
  is_parent: boolean;
  my_child_id: string | null;
  parents: { user_id: string; name: string; relation: Relation }[];
  children: Child[];
};
export type ChildSummary = Partial<Record<Metric | 'badges', number>>;
export type EventFields = { title: string; note: string; kind: 'activity' | 'challenge' | 'event'; event_date: string };
export type FamilyEvent = EventFields & { id: string; family_id: string; created_by: string | null; created_at: string };
export type Appreciation = { id: string; family_id: string; from_user: string; to_user: string | null; to_child: string | null; message: string; /** Pengirim memilih menampilkannya kepada seluruh keluarga. */ on_wall: boolean; created_at: string };
export type ConsentRecord = {
  id: number;
  child_id: string | null;
  given_by: string | null;
  consent_type: 'child_profile' | 'child_account';
  granted: boolean;
  version: string;
  created_at: string;
};
export type FeatureConfiguration = { key: string; description: string; enabled: boolean; updated_at: string };
export type AppNotification = {
  id: string;
  kind: 'achievement' | 'family' | 'content' | 'info';
  title: string;
  body: string;
  link: string | null;
  created_at: string;
  unread: boolean;
};
export type NotificationPreferences = Record<AppNotification['kind'], boolean>;
export type AnnouncementFields = { title: string; body: string; link: string | null; age_groups: ('teen' | 'adult')[]; publish_at: string };
export type Announcement = AnnouncementFields & { id: string; kind: 'info' | 'content'; created_by: string | null; created_at: string };
export type AdminUser = { id: string; full_name: string; email: string; age_group: 'teen' | 'adult' | null; created_at: string; suspended: boolean };
export type AdminUserDetail = AdminUser & { roles: RoleKey[]; lessons: number; missions: number };
type TopItem = { id: string; title: string; completed: number };
export type AdminStats = Record<
  'users' | 'teens' | 'adults' | 'parents' | 'managed_children' | 'active_users' | 'lessons' | 'quizzes' | 'missions',
  number
> & { contents: Partial<Record<ContentStatus, number>>; growth: { week_start: string; users: number }[]; top_contents: TopItem[]; top_missions: TopItem[] };
export type AuditEntry = { id: number; action: string; entity: string; entity_id: string; details: Record<string, unknown>; created_at: string; actor: string | null };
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
export type HabitCategory = 'prayer' | 'quran' | 'dhikr' | 'fasting' | 'charity' | 'worship' | 'parents' | 'manners' | 'learning' | 'health' | 'other';
export type HabitFields = { name: string; kind: 'worship' | 'good'; category: HabitCategory; target_per_week: number };
export type Habit = HabitFields & { id: string; user_id: string; archived_at: string | null; created_at: string };
export type PlannerSlot = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'anytime';
export type PlannerFields = { title: string; plan_date: string; slot: PlannerSlot };
export type PlannerItem = PlannerFields & { id: string; user_id: string; done: boolean; created_at: string };
type Journey = { id: string; title: string; description: string; age_groups: ('teen' | 'adult')[]; status: 'draft' | 'published' | 'archived'; created_at: string };
type JourneyStep = { id: string; journey_id: string; position: number; title: string; description: string };
/** Awal bulan Hijriah menurut kalender Kemenag RI. */
export type HijriMonth = { hijri_year: number; hijri_month: number; starts_on: string };
type AyahKey = { surah: number; ayah: number };
export type QuranLastRead = AyahKey & { user_id: string; updated_at: string };
export type MemorizedAyah = AyahKey & { user_id: string; memorized_on: string; stage: number; next_review_on: string };
export type QuranGoal = { user_id: string; surah: number; target_date: string; created_at: string };
export type MemorizationKind = 'new' | 'good' | 'again';
export type MemorizationLog = { id: number; user_id: string; surah: number; from_ayah: number; to_ayah: number; kind: MemorizationKind; logged_on: string; created_at: string };
export type LearningPathFields = { title: string; description: string; age_groups: ('teen' | 'adult')[] };
export type LearningPath = LearningPathFields & { id: string; published: boolean; created_at: string };
type DevotionReview = { item_id: string; decision: 'approved' | 'rejected'; note: string; reviewed_at: string };
type HabitRecord = { habit_id: string; user_id: string; done_on: string };
export type ReflectionKind = 'daily' | 'weekly' | 'monthly' | 'gratitude';
export type ReflectionAnswers = { good_deed: string; improve: string; grateful: string; plan: string };
export type Reflection = ReflectionAnswers & { id: string; user_id: string; kind: ReflectionKind; entry_date: string; created_at: string; updated_at: string };
export type GoalPeriod = 'daily' | 'weekly' | 'monthly';
export type Goal = { id: string; user_id: string; title: string; period: GoalPeriod; target: number; archived_at: string | null; created_at: string };
type GoalProgress = { goal_id: string; user_id: string; period_start: string; amount: number };
export type TasbihSession = { id: string; user_id: string; dhikr: string; count: number; target: number | null; performed_on: string; created_at: string };
export type RoleKey = 'content_editor' | 'content_reviewer' | 'admin' | 'super_admin';
export type RoleHolder = { id: string; full_name: string; roles: RoleKey[] };
export type ContentAction = 'submit' | 'approve' | 'reject' | 'publish' | 'archive' | 'revise';

export type Database = {
  public: {
    Tables: {
      legal_documents: Table<LegalDocument, never, never>;
      policy_consents: Table<PolicyConsent, never, never>;
      content_categories: Table<ContentCategory, never, never>;
      quiz_questions: Table<QuizQuestion, never, never>;
      quiz_attempts: Table<QuizAttempt, never, never>;
      activities: Table<Activity, ActivityFields, Partial<ActivityFields>>;
      activity_completions: Table<ActivityCompletion, { activity_id: string; period_start: string }, never>;
      badges: Table<Badge, BadgeFields, Partial<BadgeFields>>;
      user_badges: Table<{ user_id: string; badge_id: string; awarded_at: string }, never, never>;
      achievement_levels: Table<AchievementLevel, never, { name?: string; min_steps?: number }>;
      feature_configurations: Table<FeatureConfiguration, never, { enabled: boolean }>;
      consent_records: Table<ConsentRecord, never, never>;
      child_activity_records: Table<{ child_id: string; activity_id: string; period_start: string }, { child_id: string; activity_id: string; period_start: string }, never>;
      family_events: Table<FamilyEvent, EventFields & { family_id: string }, EventFields>;
      family_event_participants: Table<{ event_id: string; user_id: string }, { event_id: string }, never>;
      appreciations: Table<Appreciation, { family_id: string; to_user: string | null; to_child: string | null; message: string; on_wall: boolean }, { on_wall: boolean }>;
      notification_settings: Table<NotificationPreferences & { user_id: string }, NotificationPreferences & { user_id: string }, Partial<NotificationPreferences>>;
      announcements: Table<Announcement, AnnouncementFields, never>;
      role_permissions: Table<{ role_key: RoleKey; permission_key: string }, never, never>;
      permissions: Table<{ key: string; description: string }, never, never>;
      milestones: Table<Milestone, MilestoneFields, Partial<MilestoneFields>>;
      learning_contents: Table<LearningContent, ContentFields, Partial<ContentFields>>;
      content_reviews: Table<ContentReview, never, never>;
      learning_progress: Table<LearningProgress, Partial<Omit<LearningProgress, 'user_id'>> & { content_id: string }, Partial<LearningProgress>>;
      tasbih_sessions: Table<TasbihSession, Omit<TasbihSession, 'user_id' | 'created_at'>, never>;
      habits: Table<Habit, HabitFields, Partial<HabitFields & { archived_at: string }>>;
      quran_bookmarks: Table<AyahKey & { user_id: string; created_at: string }, AyahKey, never>;
      quran_last_read: Table<QuranLastRead, AyahKey, never>;
      quran_memorization: Table<MemorizedAyah, never, never>;
      quran_goals: Table<QuranGoal, { surah: number; target_date: string }, never>;
      quran_memorization_log: Table<MemorizationLog, never, never>;
      devotion_reviews: Table<DevotionReview, never, never>;
      devotion_favorites: Table<{ user_id: string; item_id: string; created_at: string }, { item_id: string }, never>;
      learning_paths: Table<LearningPath, never, never>;
      learning_path_items: Table<{ path_id: string; content_id: string; position: number }, never, never>;
      planner_items: Table<PlannerItem, PlannerFields, Partial<PlannerFields & { done: boolean }>>;
      journeys: Table<Journey, never, never>;
      journey_steps: Table<JourneyStep, never, never>;
      journey_completions: Table<{ user_id: string; step_id: string; created_at: string }, { step_id: string }, never>;
      hijri_months: Table<HijriMonth & { updated_at: string }, HijriMonth, { starts_on: string }>;
      habit_records: Table<HabitRecord, { habit_id: string; done_on: string }, never>;
      reflections: Table<Reflection, ReflectionAnswers & { kind: ReflectionKind; entry_date: string }, ReflectionAnswers>;
      goals: Table<Goal, { title: string; period: GoalPeriod; target: number }, { title?: string; target?: number; archived_at?: string }>;
      goal_progress: Table<GoalProgress, Omit<GoalProgress, 'user_id'>, never>;
      profiles: Table<Profile, never, Partial<Pick<Profile, 'full_name' | 'phone' | 'focus_areas'>>>;
    };
    Views: Record<never, never>;
    Functions: {
      record_memorization: { Args: { p_surah: number; p_from: number; p_to: number; p_kind: MemorizationKind; p_today: string }; Returns: number };
      memorization_summary: { Args: Record<string, never>; Returns: { surah: number; memorized: number }[] };
      review_devotion: { Args: { p_item_id: string; p_decision: 'approved' | 'rejected'; p_note: string }; Returns: undefined };
      save_learning_path: {
        Args: { p_id: string | null; p_title: string; p_description: string; p_age_groups: string[]; p_content_ids: string[] };
        Returns: string;
      };
      publish_learning_path: { Args: { p_id: string; p_published: boolean }; Returns: undefined };
      my_account: { Args: Record<never, never>; Returns: AccountSummary | null };
      complete_onboarding: {
        Args: { p_birth_date: string | null; p_focus_areas: string[]; p_terms_version: string | null; p_privacy_version: string | null };
        Returns: undefined;
      };
      change_content_status: { Args: { p_content_id: string; p_action: ContentAction; p_note: string | null }; Returns: undefined };
      find_user_for_role: { Args: { p_email: string }; Returns: RoleHolder | null };
      save_quiz: { Args: { p_content_id: string; p_questions: Omit<QuizQuestion, 'content_id' | 'position'>[] }; Returns: undefined };
      quiz_for_staff: { Args: { p_content_id: string }; Returns: QuizQuestion[] };
      submit_quiz: { Args: { p_content_id: string; p_answers: number[] }; Returns: QuizResult };
      refresh_my_achievements: { Args: Record<string, never>; Returns: { metrics: Record<Metric, number>; steps: number } };
      my_weekly_stats: { Args: { p_today: string; p_weeks: number }; Returns: WeeklyStats[] };
      my_family: { Args: Record<string, never>; Returns: Family | null };
      child_summary: { Args: { p_child_id: string }; Returns: ChildSummary };
      start_family: { Args: { p_name: string; p_relation: Relation }; Returns: undefined };
      save_child: { Args: { p_id: string | null; p_full_name: string; p_birth_date: string; p_consent: boolean }; Returns: string };
      create_invite: { Args: { p_child_id: string | null; p_email: string; p_consent: boolean }; Returns: string };
      accept_parent_invite: { Args: { p_code: string; p_relation: Relation }; Returns: undefined };
      set_child_access: { Args: { p_child_id: string; p_active: boolean }; Returns: undefined };
      set_my_sharing: { Args: { p_learning: boolean; p_activity: boolean }; Returns: undefined };
      delete_child: { Args: { p_child_id: string }; Returns: undefined };
      leave_family: { Args: Record<string, never>; Returns: undefined };
      my_notifications: { Args: Record<string, never>; Returns: { unread: number; items: AppNotification[] } };
      mark_notifications_seen: { Args: Record<string, never>; Returns: undefined };
      set_user_suspended: { Args: { p_user_id: string; p_suspended: boolean; p_reason: string }; Returns: undefined };
      admin_users: {
        Args: { p_search: string; p_age_group: string | null; p_status: string | null; p_limit: number; p_offset: number };
        Returns: { total: number; items: AdminUser[] };
      };
      admin_user: { Args: { p_user_id: string }; Returns: AdminUserDetail | null };
      admin_stats: { Args: Record<string, never>; Returns: AdminStats };
      admin_audit: { Args: { p_before: number | null }; Returns: AuditEntry[] };
      delete_my_account: { Args: Record<never, never>; Returns: undefined };
      set_user_role: { Args: { p_user_id: string; p_role: string; p_granted: boolean }; Returns: undefined };
    };
  };
};
