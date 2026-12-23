# Keputusan arsitektur

1. **Expo untuk semua platform, web sebagai PWA.** Manifest dan ikon sudah ada sehingga bisa dipasang ke layar utama. Mode offline (service worker) belum dibuat: cache yang keliru dapat menahan pengguna di versi lama.
2. **Login hanya dengan email.** Nomor handphone dicatat di profil tetapi belum terverifikasi, sehingga tidak boleh menjadi identitas login. Menyalakannya memerlukan penyedia SMS dan verifikasi OTP.
3. **Persetujuan ditegakkan di database.** Trigger pada `auth.users` membatalkan pembuatan akun bila persetujuan tidak sah.
4. **"Ingat saya" hanya di web.** Bila dimatikan, sesi disimpan per tab (cocok untuk perangkat bersama). Di native, sesi disimpan di Keychain/Keystore.
5. **PKCE untuk tautan email.** Reset password harus dibuka di browser yang sama dengan saat memintanya.
6. **Satu role: `parent`.** Role lain ditambahkan lewat migration saat modulnya dibangun.
