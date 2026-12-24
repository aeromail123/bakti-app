# Keputusan arsitektur

1. **Expo untuk semua platform, web sebagai PWA.** Manifest dan ikon sudah ada sehingga bisa dipasang ke layar utama. Mode offline (service worker) belum dibuat: cache yang keliru dapat menahan pengguna di versi lama.
2. **Login hanya dengan email.** Nomor handphone dicatat di profil tetapi belum terverifikasi, sehingga tidak boleh menjadi identitas login. Menyalakannya memerlukan penyedia SMS dan verifikasi OTP.
3. **Persetujuan ditegakkan di database.** Trigger pada `auth.users` membatalkan pembuatan akun bila persetujuan tidak sah.
4. **"Ingat saya" hanya di web.** Bila dimatikan, sesi disimpan per tab (cocok untuk perangkat bersama). Di native, sesi disimpan di Keychain/Keystore.
5. **PKCE untuk tautan email.** Reset password harus dibuka di browser yang sama dengan saat memintanya.
6. **Satu role: `parent`.** Role lain ditambahkan lewat migration saat modulnya dibangun.

## Tahap 1: design system dan navigasi (24 Desember 2026)

7. **Logo final: huruf B dengan lengkungan**, disimpan sebagai vektor di `components/brand/logo-mark.tsx` agar tajam di semua ukuran dan bisa diberi warna putih.
8. **Poppins untuk judul dan tombol, Inter untuk isi dan form.** Hijau lime dan hijau sekunder hanya untuk hiasan karena kontrasnya terlalu rendah untuk teks.
9. **Satu kerangka navigasi** (`components/navigation/app-shell.tsx`): menu bawah di mobile, menu samping ringkas di tablet, menu samping lengkap di desktop. Daftar menu ada di `nav-items.ts`.
10. **Modul yang belum dibangun ditandai "Segera"** (`features/coming-soon`). Tidak ada angka atau data contoh di aplikasi.
11. **Halaman `/design-system`** hanya terbuka bila `EXPO_PUBLIC_SHOW_DESIGN_SYSTEM=1`, yaitu di pratinjau Vercel.
12. **Perubahan dikerjakan di branch**, ditinjau lewat pratinjau, lalu digabung ke `main` setelah disetujui.

### Risiko yang diketahui
`npm audit` melaporkan kerentanan pada `domutils`/`css-select`/`css-what` (dibawa `react-native-svg`, dipakai saat membaca SVG dari teks) dan `minimatch` (alat build Expo). Aplikasi hanya menggambar SVG yang ditulis di dalam kode, jadi tidak ada masukan pengguna yang melewati paket tersebut. Perbarui saat versi yang cocok dengan Expo SDK tersedia; jangan memakai `npm audit fix --force`.
