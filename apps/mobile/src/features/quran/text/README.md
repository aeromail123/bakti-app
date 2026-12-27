# Teks Al-Qur'an

JANGAN mengubah berkas di folder ini. Uji `quran-text.test.ts` memeriksa checksum seluruh teks.

Tanzil Quran Text (Uthmani, version 1.1)
Copyright (C) 2007-2021 Tanzil Project
License: Creative Commons Attribution 3.0
Sumber: https://tanzil.net

Izin Tanzil: teks boleh disalin dan disebarkan utuh, tetapi tidak boleh diubah; aplikasi yang
memakainya harus menyebut sumber dan menautkan tanzil.net.

Satu berkas per surah. Basmalah di awal surah 2 sampai 114 (selain surah 9) dipisah ke `basmalah`
hanya untuk tampilan; `basmalah + spasi + ayat[0]` sama persis dengan baris aslinya.

Asal salinan: versi 1.1 dari paket npm `@hududed/ground-truth-mcp` 0.3.1, dibandingkan karakter demi
karakter dengan salinan 1.0.2 yang masih memuat catatan hak cipta Tanzil. Ke-322 perbedaannya sama
persis dengan daftar perubahan resmi 1.0.2 ke 1.1 (https://tanzil.net/docs/text_updates).
Sebelum rilis, unduh ulang dari tanzil.net dan cocokkan checksumnya.

**Kekurangan yang diketahui (27 Desember 2026):** salinan ini tidak memuat tanda waqaf. Huruf dan harakatnya sudah
cocok dengan salinan Tanzil ketiga (1.0.2 dengan tanda waqaf). Ganti dengan berkas resmi dari https://tanzil.net/download/
(Uthmani, "Include pause marks", "Include sajdah signs", Text with aya numbers), lalu perbarui checksum di uji.
