# Konfigurasi Supabase dan Vercel

## Environment variable

| Nama | Isi | Rahasia? |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | URL proyek Supabase | Tidak |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Kunci `sb_publishable_...` | Tidak; aman karena data dijaga RLS |

Jangan pernah memasukkan `sb_secret_...` atau `service_role` ke aplikasi ini.

## Supabase Dashboard

| Proyek | Kode | Dipakai oleh |
|---|---|---|
| **BAKTI** | `illspixreqbdvwxnnkpe` | Situs online (data asli) |
| **BAKTI-QU dev** | `nifaprmdgjitdmpojrcx` | Pratinjau dan komputer pengembang (uji coba) |

Pastikan kode proyek di alamat browser sebelum mengubah pengaturan. Untuk proyek dev, Redirect URLs cukup `https://*-aero-0c71.vercel.app/**` dan `http://localhost:8081/**`.

1. **Authentication > URL Configuration**
   - Site URL: `https://bakti-app.vercel.app`
   - Redirect URLs (satu per baris):
     - `https://bakti-app.vercel.app/auth/callback`
     - `https://bakti-app.vercel.app/reset-password`
     - `http://localhost:8081/auth/callback`
     - `http://localhost:8081/reset-password`
     - `bakti://auth/callback`
     - `bakti://reset-password`
2. **Authentication > Sign In / Providers > Email**: aktifkan *Confirm email*; panjang password minimum 8; wajib huruf dan angka. Validasi di aplikasi dapat dilewati, jadi aturan di server tetap diperlukan.
3. **SMTP**: layanan email bawaan Supabase hanya untuk percobaan dan sangat terbatas. Pasang SMTP sendiri sebelum aplikasi dipakai umum.
4. **Authentication > Emails > Templates**: isi templat berikut dengan berkas di `supabase/templates/`. Tautannya membawa token langsung ke aplikasi, sehingga bisa dibuka di perangkat mana pun. Pasang **setelah** versi aplikasi yang mendukungnya tayang.
   - *Confirm sign up*: `confirmation.html`, subjek "Verifikasi email BAKTI-QU"
   - *Reset password*: `recovery.html`, subjek "Buat password baru BAKTI-QU"

## Vercel

Proyek `bakti-app` sudah terhubung ke repository ini (Root Directory `apps/mobile`) dan kedua environment variable sudah terisi. Setiap push ke `main` otomatis memperbarui https://bakti-app.vercel.app. Pengaturan build ada di `apps/mobile/vercel.json`.

## Hal yang perlu diketahui

- Akun baru wajib membawa nama, tanggal lahir (18+), dan versi dokumen legal yang aktif. Karena itu tombol **Add user** di Supabase Dashboard akan gagal; daftarkan akun lewat aplikasi.
- Bila isi dokumen legal berubah: tambahkan versi baru di `legal_documents` lewat migration, lalu naikkan versinya di `src/constants/legal.ts` pada rilis yang sama.
