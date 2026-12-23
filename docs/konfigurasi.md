# Konfigurasi Supabase dan Vercel

## Environment variable

| Nama | Isi | Rahasia? |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | URL proyek Supabase | Tidak |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Kunci `sb_publishable_...` | Tidak; aman karena data dijaga RLS |

Jangan pernah memasukkan `sb_secret_...` atau `service_role` ke aplikasi ini.

## Supabase Dashboard

1. **Authentication > URL Configuration**
   - Site URL: alamat aplikasi (selama pengembangan `http://localhost:8081`).
   - Redirect URLs: `http://localhost:8081/auth/callback`, `http://localhost:8081/reset-password`, `bakti://auth/callback`, `bakti://reset-password`, dan pasangan yang sama untuk domain production.
2. **Authentication > Sign In / Providers > Email**: aktifkan *Confirm email*; panjang password minimum 8; wajib huruf dan angka. Validasi di aplikasi dapat dilewati, jadi aturan di server tetap diperlukan.
3. **SMTP**: layanan email bawaan Supabase hanya untuk percobaan dan sangat terbatas. Pasang SMTP sendiri sebelum aplikasi dipakai umum.

## Vercel

Import repository, atur **Root Directory** ke `apps/mobile`, lalu isi kedua environment variable di atas. Pengaturan lain sudah ada di `vercel.json`.

## Hal yang perlu diketahui

- Akun baru wajib membawa nama, nomor handphone, dan versi dokumen legal yang aktif. Karena itu tombol **Add user** di Supabase Dashboard akan gagal; daftarkan akun lewat aplikasi.
- Bila isi dokumen legal berubah: tambahkan versi baru di `legal_documents` lewat migration, lalu naikkan versinya di `src/constants/legal.ts` pada rilis yang sama.
