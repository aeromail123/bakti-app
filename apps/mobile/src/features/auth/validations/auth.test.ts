import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizePhone, validateBirthDate, validateEmail, validateLogin, validateNewPassword, validateRegister } from './auth.ts';

const valid = {
  fullName: 'Siti Aminah',
  email: 'siti@email.com',
  birthDate: '17/05/1990',
  phone: '0812-3456-7890',
  password: 'rahasia123',
  confirmPassword: 'rahasia123',
  acceptTerms: true,
  acceptPrivacy: true,
};

test('nomor handphone dinormalkan ke format internasional', () => {
  for (const input of ['081234567890', '0812-3456-7890', '6281234567890', '+62 812 3456 7890', '81234567890', '006281234567890']) {
    assert.equal(normalizePhone(input), '+6281234567890', input);
  }
  assert.equal(normalizePhone('+60123456789'), '+60123456789');
});

test('nomor handphone tidak valid ditolak', () => {
  for (const input of ['', '0812', 'abc', '+0812345678', '0211234567', '08123456789012345', '+62 812 abc 7890']) {
    assert.equal(normalizePhone(input), null, input);
  }
});

test('email', () => {
  assert.equal(validateEmail('  Siti@Email.com '), undefined);
  for (const input of ['', 'siti', 'siti@', 'siti@email', 'a b@email.com']) assert.ok(validateEmail(input), input);
  assert.match(validateEmail('081234567890') ?? '', /belum tersedia/);
});

test('kekuatan password', () => {
  assert.equal(validateNewPassword('rahasia123'), undefined);
  for (const input of ['', 'abc123', 'hanyahuruf', '1234567890', `a1${'x'.repeat(80)}`]) assert.ok(validateNewPassword(input), input);
});

test('registrasi valid tidak menghasilkan error', () => assert.deepEqual(validateRegister(valid), {}));

test('nomor handphone opsional, tetapi harus benar bila diisi', () => {
  assert.deepEqual(validateRegister({ ...valid, phone: ' ' }), {});
  assert.deepEqual(Object.keys(validateRegister({ ...valid, phone: '0812' })), ['phone']);
});

test('batas usia pendaftaran mandiri', () => {
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  const birthday = (years: number, days: number) => {
    const d = new Date(now.getFullYear() - years, now.getMonth(), now.getDate() + days);
    return `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
  };
  assert.equal(validateBirthDate(birthday(18, 0)), undefined);
  assert.match(validateBirthDate(birthday(18, 1)) ?? '', /18 tahun/);
  for (const input of ['', '31/02/1990', '01/01/1899', birthday(-1, 0)]) assert.ok(validateBirthDate(input), input);
});

test('registrasi: konfirmasi password dan kedua persetujuan wajib', () => {
  const errors = validateRegister({ ...valid, confirmPassword: 'beda12345', acceptTerms: false, acceptPrivacy: false });
  assert.deepEqual(Object.keys(errors).sort(), ['acceptPrivacy', 'acceptTerms', 'confirmPassword']);
});

test('login hanya memeriksa kelengkapan, bukan kekuatan password', () => {
  assert.deepEqual(validateLogin({ email: 'siti@email.com', password: 'x' }), {});
  assert.deepEqual(Object.keys(validateLogin({ email: '', password: '' })), ['email', 'password']);
});
