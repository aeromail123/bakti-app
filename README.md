# BAKTI-QU

*Bersama Tumbuh, Menjadi Pribadi yang Berakhlak Mulia.*

Platform pendidikan karakter Islami untuk keluarga. Satu basis kode (Expo + React Native + TypeScript) untuk web/PWA, Android, dan iOS, dengan Supabase sebagai autentikasi dan database.

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org) 22.18 atau lebih baru.

```bash
cd apps/mobile
npm install
cp .env.example .env.local   # lewati bila .env.local sudah ada; lalu isi nilainya
npm run web                  # buka http://localhost:8081
```

| Perintah | Kegunaan |
|---|---|
| `npm run web` | Menjalankan versi web |
| `npm test` | Uji aturan validasi |
| `npm run typecheck` / `npm run lint` | Memeriksa kode |
| `npm run build:web` | Membuat versi siap deploy di `dist/` |

## Struktur

```
apps/mobile/
  src/app/          Rute halaman (tipis; hanya memanggil layar dari features)
  src/features/     Fitur: auth (screens, components, hooks, services, validations), splash, dashboard, account, learning, habits, journal, goals, missions, quiz, achievements, family, notifications, admin, legal, design-system
  src/components/   Komponen bersama: ui (tombol, kolom, kartu, dialog), navigation (menu), brand (logo, hiasan)
  src/constants/    Warna, ukuran, versi dokumen legal
  src/lib/          Koneksi Supabase, penyimpanan sesi
supabase/migrations/  Perubahan database, berurutan
supabase/tests/       Uji hak akses database otomatis
docs/               Panduan konfigurasi dan keputusan arsitektur
```

Lihat [docs/konfigurasi.md](docs/konfigurasi.md) sebelum mencoba pendaftaran akun atau deploy.
