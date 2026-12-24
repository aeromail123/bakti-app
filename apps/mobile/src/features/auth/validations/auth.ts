import { ageOn, parseDateInput } from '../../../lib/date.ts';

/** Aturan validasi form. Fungsi murni: tidak bergantung pada React sehingga mudah diuji. */
export type Errors<T> = Partial<Record<keyof T, string>>;

export type LoginValues = { email: string; password: string };
export type RegisterValues = {
  fullName: string;
  email: string;
  /** HH/BB/TTTT */
  birthDate: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
};
export type JoinValues = Omit<RegisterValues, 'birthDate' | 'phone'> & { code: string };
export type ResetValues = Pick<RegisterValues, 'password' | 'confirmPassword'>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const E164 = /^\+[1-9]\d{7,14}$/;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** "0812-3456-7890" -> "+6281234567890". Nomor luar negeri ditulis lengkap dengan "+". Null bila tidak valid. */
export function normalizePhone(input: string): string | null {
  let phone = input.replace(/[\s().-]/g, '');
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
  else if (phone.startsWith('0')) phone = `+62${phone.slice(1)}`;
  else if (phone.startsWith('62')) phone = `+${phone}`;
  else if (phone.startsWith('8')) phone = `+62${phone}`;
  if (phone.startsWith('+62') && !/^\+628\d{7,11}$/.test(phone)) return null;
  return E164.test(phone) ? phone : null;
}

export function validateEmail(email: string) {
  const value = normalizeEmail(email);
  if (!value) return 'Email wajib diisi.';
  if (!value.includes('@') && normalizePhone(value)) {
    return 'Masuk dengan nomor handphone belum tersedia. Gunakan email yang terdaftar.';
  }
  if (!EMAIL.test(value) || value.length > 254) return 'Format email belum benar. Contoh: nama@email.com';
}

export function validateNewPassword(password: string) {
  if (!password) return 'Password wajib diisi.';
  if (password.length < 8) return 'Password minimal 8 karakter.';
  if (new TextEncoder().encode(password).length > 72) return 'Password terlalu panjang.'; // batas bcrypt
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return 'Gunakan gabungan huruf dan angka.';
}

export function validateFullName(fullName: string) {
  const name = fullName.trim();
  if (!name) return 'Nama lengkap wajib diisi.';
  if (name.length < 2 || name.length > 100) return 'Nama harus 2 sampai 100 karakter.';
}

export const MIN_SELF_REGISTER_AGE = 18; // aturan yang sama ditegakkan database

export function validateBirthDate(text: string) {
  if (!text) return 'Tanggal lahir wajib diisi.';
  const date = parseDateInput(text);
  if (!date || date < '1900-01-01' || ageOn(date) < 0) return 'Tanggal belum benar. Contoh: 17/05/1990';
  if (ageOn(date) < MIN_SELF_REGISTER_AGE) {
    return 'Pendaftaran mandiri untuk usia 18 tahun ke atas. Akun remaja dibuat bersama orang tua lewat kode undangan.';
  }
}

/** Nomor handphone opsional; bila diisi harus benar. */
export function validatePhone(phone: string) {
  if (phone.trim() && !normalizePhone(phone)) return 'Nomor belum benar. Contoh: 081234567890, atau +60123456789 untuk luar negeri.';
}

export type ProfileValues = Pick<RegisterValues, 'fullName' | 'phone'>;

export function validateProfile(values: ProfileValues): Errors<ProfileValues> {
  return clean<ProfileValues>({ fullName: validateFullName(values.fullName), phone: validatePhone(values.phone) });
}

function clean<T>(errors: Errors<T>): Errors<T> {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as Errors<T>;
}

export function validateLogin(values: LoginValues): Errors<LoginValues> {
  return clean<LoginValues>({
    email: validateEmail(values.email),
    password: values.password ? undefined : 'Password wajib diisi.',
  });
}

export function validateReset(values: ResetValues): Errors<ResetValues> {
  return clean<ResetValues>({
    password: validateNewPassword(values.password),
    confirmPassword: !values.confirmPassword
      ? 'Ulangi password untuk konfirmasi.'
      : values.confirmPassword !== values.password
        ? 'Konfirmasi password belum sama.'
        : undefined,
  });
}

export function validateRegister(values: RegisterValues): Errors<RegisterValues> {
  return clean<RegisterValues>({
    ...validateProfile(values),
    email: validateEmail(values.email)?.replace(/^Masuk dengan.*$/, 'Kolom ini untuk email, bukan nomor handphone.'),
    birthDate: validateBirthDate(values.birthDate),
    ...validateReset(values),
    acceptTerms: values.acceptTerms ? undefined : 'Setujui Syarat & Ketentuan untuk melanjutkan.',
    acceptPrivacy: values.acceptPrivacy ? undefined : 'Setujui Kebijakan Privasi untuk melanjutkan.',
  });
}

/** Pendaftaran remaja: usianya diambil dari profil yang dibuat orang tua. */
export function validateJoin(values: JoinValues): Errors<JoinValues> {
  const { birthDate: _birthDate, phone: _phone, ...errors } = validateRegister({ ...values, birthDate: '01/01/1990', phone: '' });
  return clean<JoinValues>({ ...errors, code: values.code.replace(/[^0-9a-z]/gi, '').length === 12 ? undefined : 'Kode terdiri dari 12 huruf dan angka.' });
}
