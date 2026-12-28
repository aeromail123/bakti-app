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
10. **Tidak ada angka atau data contoh di aplikasi.** Modul yang belum dibangun tidak ditampilkan.
11. **Halaman `/design-system`** hanya terbuka bila `EXPO_PUBLIC_SHOW_DESIGN_SYSTEM=1`, yaitu di pratinjau Vercel.
12. **Perubahan dikerjakan di branch**, ditinjau lewat pratinjau, lalu digabung ke `main` setelah disetujui.

### Risiko yang diketahui
`npm audit` melaporkan kerentanan pada `domutils`/`css-select`/`css-what` (dibawa `react-native-svg`, dipakai saat membaca SVG dari teks) dan `minimatch` (alat build Expo). Aplikasi hanya menggambar SVG yang ditulis di dalam kode, jadi tidak ada masukan pengguna yang melewati paket tersebut. Perbarui saat versi yang cocok dengan Expo SDK tersedia; jangan memakai `npm audit fix --force`.

## Tahap 2: usia, role, dan akun (24 Desember 2026)

13. **Empat hal dipisah:** kelompok usia (dihitung dari `birth_date`), Parent Mode (Tahap 6), system role (`user_roles`), dan hubungan keluarga (Tahap 6). Kolom lama `profiles.role` tidak dipakai lagi.
14. **Pendaftaran mandiri hanya usia 18+**, ditegakkan trigger database. Pendaftaran yang ditolak tidak menyimpan data apa pun. Akun remaja dibuat dari profil anak dengan persetujuan orang tua.
15. **Tanggal lahir hanya bisa diisi sekali.** Bila salah, koreksinya kelak lewat admin.
16. **Izin lewat permission, bukan nama role.** Kebijakan RLS memakai `private.has_permission('...')`. Super Admin pun tidak bisa membaca profil atau jurnal pengguna.
17. **Role hanya berubah lewat `set_user_role()`**; tidak ada yang bisa mengubah role sendiri. Setiap perubahan role dan permission tercatat di `audit_logs`.
18. **Hapus akun butuh password yang baru dimasukkan** (diperiksa database lewat klaim `amr`, batas 10 menit). Audit log hanya menyimpan kode akun.
19. **Data pribadi dibuang dari metadata auth** setelah pendaftaran karena metadata ikut tertulis di token sesi.
20. **Fungsi inti ada di schema `private`**; schema `public` hanya berisi pembungkus.
21. **Dua database:** "BAKTI" untuk production, "BAKTI-QU dev" untuk pratinjau dan pengembangan.

## Tahap 3 dan 4: konten dan modul harian (24 Desember 2026)

22. **Status materi hanya berubah lewat `change_content_status()`**: draf, menunggu tinjauan, disetujui, terbit, arsip. Penulis tidak bisa menyetujui tulisannya sendiri, dan materi tanpa rujukan tidak bisa diajukan. Tombol di aplikasi hanya mengikuti aturan itu.
23. **Kebiasaan, jurnal, target, dan riwayat belajar hanya bisa diakses pemiliknya.** Tidak ada kebijakan akses untuk peran pengelola mana pun. Pengelola server secara teknis tetap bisa menjangkau database; ini ditulis terbuka di Kebijakan Privasi.
24. **Satu jurnal per jenis per periode.** Membuka "Tulis jurnal" lagi pada periode yang sama akan melanjutkan tulisan yang ada.
25. **Pekan dimulai hari Senin** dan "hari ini" mengikuti jam perangkat pengguna.
26. **Halaman memuat data lewat `useAsync` + `AsyncView`** (memuat, gagal, isi) dan menyimpan lewat `writeFailure` (`lib/db.ts`), sehingga pesan kesalahan seragam.
27. **Isi materi berupa teks biasa**: baris kosong memisah paragraf, `## ` untuk subjudul. Tidak ada HTML, jadi tidak ada celah XSS.

## Tahap 5: kuis, misi, dan pencapaian (24 Desember 2026)

28. **Cerita, gaya hidup, perjalanan diri, dan parenting memakai tabel materi yang sama.** Bedanya hanya `content_categories.collection`, sehingga semuanya melewati peninjauan yang sama.
29. **Kuis menempel pada materi** dan hanya bisa diubah saat materi masih draf, jadi soalnya ikut ditinjau. Penilaian dilakukan di server; kunci jawaban baru dikirim setelah dijawab.
30. **Misi hanya bisa dicatat pada periode berjalan**, dengan kelonggaran satu hari untuk perbedaan zona waktu. Tidak ada permintaan foto atau bukti.
31. **Badge dan level hanya menghitung kegiatan sendiri** dan diberikan oleh `refresh_my_achievements()`. Tidak ada peringkat dan tidak ada data pembanding antar pengguna.

## Tahap 6: keluarga dan akun remaja (24 Desember 2026)

32. **Tabel keluarga, anak, dan undangan tertutup sepenuhnya** bagi aplikasi. Semua baca dan tulis lewat fungsi yang memeriksa hubungan keluarga. Satu orang dewasa berada di satu keluarga; `parent_settings` dari panduan awal tidak dibuat karena Mode Orang Tua cukup ditandai baris di `family_relationships`.
33. **Akun remaja hanya lewat undangan orang tua.** Kode sekali pakai, terikat email, berlaku 7 hari, dan hanya hash-nya yang disimpan. Tanggal lahir diambil dari profil anak. Profil lama yang ditautkan, bukan dibuat ulang, dan riwayat misinya pindah dalam satu transaksi.
34. **Saklar `teen_accounts` mati secara default.** Nyalakan setelah dokumen persetujuan ditinjau ahli hukum.
35. **Persetujuan dan pencabutannya hanya bertambah** di `consent_records`. Saat izin dicabut, akun remaja dijeda dan materi, misi, serta keluarga tertutup di tingkat database.
36. **Orang tua hanya melihat jumlah kegiatan 30 hari**, itu pun bila remajanya membagikan. Setelah berusia 18 tahun ringkasan berhenti otomatis.
37. **Orang tua terakhir tidak bisa pergi** selama masih ada akun remaja di keluarganya.

## Tahap 7: pengelola dan notifikasi (24 Desember 2026)

38. **Notifikasi tampil di dalam aplikasi**, belum berupa push ke HP. Kejadian pribadi (badge, apresiasi, kegiatan keluarga) dibuat trigger database; pengumuman dan materi baru disimpan satu baris untuk semua orang dan tampil sendiri saat jadwalnya tiba. Isi apresiasi tidak disalin ke notifikasi.
39. **Tautan notifikasi hanya ke halaman di dalam aplikasi**, diperiksa database.
40. **Daftar pengguna untuk admin** hanya berisi nama, email, kelompok usia, role, dan jumlah kegiatan. Nomor HP, tanggal lahir, keluarga, dan isi catatan tidak dikirim.
41. **Menangguhkan akun** menutup materi, misi, keluarga, dan semua izin pengelola di tingkat database. Alasan wajib dan masuk audit log. Akun pengelola hanya bisa ditangguhkan Super Admin.
42. **Analitik hanya angka gabungan.** Isi role dan izin hanya bisa diubah lewat migration.

### Migration
Uji di komputer: `DATABASE_URL=postgres://... supabase/tests/run.sh` pada PostgreSQL kosong. Urutan rilis: pasang di dev, tinjau pratinjau, pasang di production, baru gabungkan ke `main`.

## v2.0 Tahap A dan B: menu baru dan Tools Ibadah (25 Desember 2026)

43. **Lima menu utama**: Beranda, Belajar, Growth, Tools, Profil. Keluarga ada di menu samping (tablet, laptop) serta di Beranda dan Profil. Alamat lama tetap berfungsi; daftar target pindah ke `/growth/goals`.
44. **Lokasi tidak pernah dikirim ke server kita.** Disimpan di perangkat lewat `lib/device-store.ts`, dibulatkan tiga angka desimal (sekitar 100 m). Kecamatan dan kabupaten/kota dicari di perangkat dari batas wilayah di `features/location/districts/` (satu berkas per provinsi, diunduh hanya saat lokasi dicari).
45. **Waktu shalat dihitung di perangkat** dengan `adhan`, mengikuti jadwal SIHAT Kemenag: satu titik acuan per kabupaten/kota, Subuh 20 dan Isya 18 derajat, Maghrib dan Terbit saat matahari 1 derajat di bawah ufuk, ihtiyat 2 menit (Dzuhur 3). Sebanyak 56 daerah, umumnya dataran tinggi, memakai 2 derajat; enam kabupaten pegunungan Papua juga memakai Subuh 21 dan Isya 19. Pola ini disimpulkan dari datanya, bukan dari dokumen resmi. Diuji terhadap 2.238.180 waktu di 511 daerah untuk 2026 dan 2027 (`ehary-devs/data-jadwal-sholat`): 98,2% tepat sampai menitnya, sisanya selisih 1 menit. Titik acuan resmi Nias Utara, Konawe Kepulauan, dan Empat Lawang meleset sekitar 100 km, jadi ketiganya memakai lokasi sebenarnya. Periksa ulang bila Kemenag mengubah kriterianya.
45a. **GPS di web dibaca langsung** (`position.web.ts`), bukan lewat expo-location, karena versi webnya menerima posisi lama tanpa batas umur dan tidak meminta ketelitian tinggi.
46. **Kiblat** memakai arah lingkaran besar dari utara sejati. Bacaan kompas dikoreksi dengan deklinasi magnetik (`geomagnetism`, World Magnetic Model). Model berlaku sampai akhir 2029; perbarui paketnya setelah itu.
47. **Kompas jujur**: orientasi relatif diabaikan, akurasi hanya disebut bila perangkat melaporkannya, dan jarum tidak dianimasikan tanpa sensor.
48. **Peta kiblat digambar sendiri** dengan proyeksi yang menjaga arah dari posisi pengguna (`map-projection.ts`), sehingga lokasi tidak dikirim ke penyedia peta.
49. **Tasbih**: hitungan berjalan disimpan di perangkat per akun; riwayat disimpan di `tasbih_sessions` (hanya pemilik). Tulisan Arab dan arti bacaan menunggu modul Doa & Dzikir yang ditinjau.
50. **Pengingat shalat belum dibuat.** Browser tidak bisa menjaminnya saat aplikasi tertutup; dikerjakan bersama aplikasi Android/iOS.

Sumber data: kabupaten/kota dan batas kecamatan dari `cahyadsn/wilayah` dan `cahyadsn/wilayah_boundaries` (MIT), titik acuan jadwal dari SIHAT Kemenag, garis daratan dari Natural Earth (domain publik).

## v2.0 Tahap F: pertumbuhan dan kalender Hijriah (26 Desember 2026)

51. **Kategori kebiasaan** ada di `habits.category`; `kind` (ibadah/kebaikan) mengikuti kategori dan tetap diisi. Pelacak puasa cukup lewat kategori Puasa, bukan modul sendiri.
52. **Planner harian** (`planner_items`) dikelompokkan menurut waktu shalat, hanya bisa dibaca pemiliknya, dan tidak menambah poin.
53. **Journey of Kindness** berisi kebaikan sehari-hari tanpa klaim keagamaan. Urutan langkah dijaga aplikasi, bukan database, karena bukan urusan keamanan. Belum ada halaman pengelola; isinya sementara diubah lewat migration. Usulan isi harus ditinjau bila nanti memuat dalil.
54. **Pohon pertumbuhan** hanya gambar dari level pencapaian. Tidak layu karena waktu dan tidak dibandingkan antar pengguna.
55. **Kalender Hijriah** memakai daftar awal bulan (`hijri_months`), bukan rumus. Data Desember 2025 sampai Januari 2028 disusun dari pemberitaan kalender Kemenag, bukan dari berkas resminya. Setelah sidang isbat, Super Admin menggesernya di Pengaturan Sistem; database menolak bulan yang bukan 29 atau 30 hari dan mencatat perubahan. Di luar daftar, aplikasi berkata belum tersedia.
56. **Dinding apresiasi** adalah kolom `appreciations.on_wall`. Hanya pengirim yang bisa menampilkan pesan; penerima hanya bisa menurunkannya.

## v2.0 Tahap C dan D: Al-Qur'an, murottal, hafalan (PRATINJAU, 26 Desember 2026)

Branch `tahap-cd-quran` **jangan digabung ke `main`** sebelum: LPMQ menjawab soal tashih dan terjemahan, guru peninjau memilih teks mushaf, izin audio jelas, dan kebijakan privasi menyebut bookmark, bacaan terakhir, serta hafalan (versinya dinaikkan).

57. **Teks Arab** ikut di dalam aplikasi: Tanzil Uthmani 1.1 (berkas resmi, dengan tanda waqaf dan sajdah), satu berkas per surah, dengan checksum yang diuji. Asal salinan dan cara memeriksanya ada di `features/quran/text/README.md`.
58. **Terjemahan Kemenag tidak disimpan** di kode atau database karena izin menyebarkannya belum ada. Diambil dari AlQuran.cloud saat dibaca; bila jumlah ayatnya tidak cocok, terjemahan tidak ditampilkan.
59. **Audio diputar langsung** dari `cdn.islamic.network`. Ketentuannya untuk pemakaian pribadi dan pendidikan, jadi sebelum rilis perlu izin atau pindah ke Quran Foundation. Cukup mengganti `features/murottal/qaris.ts`.
60. **Satu elemen audio untuk semua ayat**, karena Safari di iPhone menolak elemen baru tanpa sentuhan. Belum ada pemutar untuk aplikasi Android/iOS.
61. **Murajaah** berjarak 1, 3, 7, 14, 30 hari. Ini pilihan aplikasi, bukan ketentuan agama, dan dikatakan begitu di layar.
62. Halaman "Ayat Detail" digabung ke pembaca (tombol di tiap ayat). Tempat turunnya surah tidak ditampilkan karena sumbernya berbeda-beda.

## v2.0 Tahap E: doa dan dzikir, hikmah harian, jalur belajar (27 Desember 2026)

63. **Teks doa berada di aplikasi, persetujuannya di database.** `features/devotions/library.json` disalin dari dua-dhikr (MIT) dan Tanzil; lihat README di folder itu. `id` adalah sidik jari isi, sehingga teks yang berubah otomatis kembali ke "belum diperiksa".
64. **Pengguna hanya melihat yang disetujui** peninjau konten (`review_devotion`, tercatat di audit). Di pratinjau semuanya tampil dengan tanda "Belum diperiksa guru", memakai penanda `EXPO_PUBLIC_SHOW_DESIGN_SYSTEM` yang tidak dinyalakan di production.
65. **Keutamaan (fawaid) tidak disalin** karena banyak yang tanpa rujukan. Perbaikan teks dilakukan lewat kode, bukan panel, agar perubahan terlacak.
66. **Hikmah harian** adalah satu kalimat singkat (maks. 120 huruf): intisari ayat bergantian dengan kata penyemangat umum. Intisari selalu menautkan ayat lengkapnya dan disebut bukan terjemahan. Mengikuti pemeriksaan yang sama.
67. **Jalur belajar** hanya mengurutkan materi yang sudah terbit; kemajuannya memakai `learning_progress` yang sudah ada.
68. Kebijakan privasi perlu menyebut doa favorit sebelum rilis (versi dinaikkan bersama migration baru).
69. **Getar tasbih** (28 Desember 2026): kotak centang hanya tampil di perangkat yang bisa bergetar. iPhone/iPad, Firefox, dan laptop mendapat penjelasan alasannya. Chrome di laptop menyediakan `navigator.vibrate` walau tidak ada motornya, jadi jenis perangkat ikut diperiksa (`vibration-support.ts`). Getaran per hitungan 50 ms karena 20 ms tidak terasa di sebagian HP.
