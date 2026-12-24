import { unwrap, writeFailure, type Failure } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import type { ContentAction, ContentFields, ContentReview, ContentStatus, LearningContent, RoleHolder, RoleKey } from '@/types/database';

export const STATUSES = [
  { value: 'draft', label: 'Draf' },
  { value: 'pending_review', label: 'Menunggu tinjauan' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'published', label: 'Terbit' },
  { value: 'archived', label: 'Arsip' },
] as const satisfies readonly { value: ContentStatus; label: string }[];

export const ROLES = [
  { key: 'content_editor', name: 'Editor Konten', description: 'Menulis dan mengajukan materi' },
  { key: 'content_reviewer', name: 'Reviewer Konten', description: 'Meninjau materi tulisan orang lain' },
  { key: 'admin', name: 'Admin', description: 'Menerbitkan dan mengarsipkan materi' },
  { key: 'super_admin', name: 'Super Admin', description: 'Mengatur role dan melihat audit log' },
] as const satisfies readonly { key: RoleKey; name: string; description: string }[];

type ActionSpec = { action: ContentAction; permission: string; from: readonly ContentStatus[]; label: string };
/** Hanya untuk menampilkan tombol; aturan sebenarnya ada di database (change_content_status). */
export const ACTIONS: readonly ActionSpec[] = [
  { action: 'submit', permission: 'content.write', from: ['draft'], label: 'Ajukan untuk ditinjau' },
  { action: 'approve', permission: 'content.review', from: ['pending_review'], label: 'Setujui' },
  { action: 'reject', permission: 'content.review', from: ['pending_review'], label: 'Kembalikan dengan catatan' },
  { action: 'publish', permission: 'content.publish', from: ['approved'], label: 'Terbitkan' },
  { action: 'archive', permission: 'content.publish', from: ['published'], label: 'Arsipkan' },
  { action: 'revise', permission: 'content.write', from: ['approved', 'published', 'archived'], label: 'Revisi (kembali ke draf)' },
];

const MESSAGES: Record<string, string> = {
  FORBIDDEN: 'Kamu tidak punya izin untuk tindakan ini.',
  INVALID_STATUS: 'Status materi sudah berubah. Muat ulang halaman ini.',
  CONTENT_INCOMPLETE: 'Lengkapi ringkasan, isi, dan minimal satu rujukan. Video dan audio juga butuh tautan media.',
  CANNOT_REVIEW_OWN: 'Tulisan sendiri harus ditinjau orang lain.',
  NOTE_REQUIRED: 'Tulis catatan agar penulis tahu apa yang perlu diperbaiki.',
  ADULT_ONLY: 'Role pengelola hanya untuk pengguna dewasa.',
  CANNOT_CHANGE_OWN_ROLE: 'Role sendiri tidak bisa diubah. Minta Super Admin lain.',
};

export const fetchByStatus = async (status: ContentStatus, limit: number) =>
  unwrap(
    await supabase
      .from('learning_contents')
      .select('id, title, content_type, category_key, version, updated_at')
      .eq('status', status)
      .order('updated_at', { ascending: false })
      .limit(limit),
  );

export async function fetchForStaff(id: string): Promise<{ content: LearningContent; reviews: ContentReview[] }> {
  const [content, reviews] = await Promise.all([
    supabase.from('learning_contents').select('*').eq('id', id).maybeSingle(),
    supabase.from('content_reviews').select('*').eq('content_id', id).order('created_at', { ascending: false }),
  ]);
  return { content: unwrap(content), reviews: unwrap(reviews) };
}

export async function saveContent(id: string | null, fields: ContentFields): Promise<{ id: string } | Failure> {
  const contents = supabase.from('learning_contents');
  const result = id
    ? await contents.update(fields).eq('id', id).select('id').maybeSingle()
    : await contents.insert(fields).select('id').maybeSingle();
  const failure = writeFailure(result, MESSAGES);
  if (failure) return failure;
  // Tidak ada baris yang berubah berarti materi sudah bukan draf.
  return result.data ?? { code: 'INVALID_STATUS', message: MESSAGES.INVALID_STATUS ?? '' };
}

export const changeStatus = async (id: string, action: ContentAction, note: string | null) =>
  writeFailure(await supabase.rpc('change_content_status', { p_content_id: id, p_action: action, p_note: note }), MESSAGES);

export async function findUser(email: string): Promise<{ user: RoleHolder | null } | Failure> {
  const result = await supabase.rpc('find_user_for_role', { p_email: email });
  return writeFailure(result, MESSAGES) ?? { user: result.data };
}

export const setRole = async (userId: string, role: RoleKey, granted: boolean) =>
  writeFailure(await supabase.rpc('set_user_role', { p_user_id: userId, p_role: role, p_granted: granted }), MESSAGES);
