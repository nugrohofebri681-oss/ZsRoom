# Aturan UI interaksi: tiga mode tampilan

Berlaku untuk seluruh kamar asli. Modul dibuat supaya bisa dipakai map lain (Sanur S02
dan seterusnya) **tanpa** menyalin kode. Branch S02 tidak diubah di fase ini.

| Mode | Untuk | Posisi | Modul |
|---|---|---|---|
| **A. Dialog RPG bawah** | Percakapan, deskripsi singkat, observasi, celetukan (bark) | Bawah viewport gameplay. Tidak pernah di atas karakter atau di tengah layar | `kamar/zdialog.js` + `zdialog.css` |
| **B. Panel interaksi tengah** | Lemari, menu komputer, galeri foto, inventaris, menu banyak pilihan | Tengah (portrait: sheet bawah penuh lebar) | `kamar/ui.js` (`ZUI.sheet`), `lemari.js`, `album.js`, gaya `kamar/cream.css` |
| **C. Scene bergambar** | Tidur, makeup, membaca, komputer, main dengan kucing | Layar penuh / panel besar dengan ilustrasi | `makeup.js`, ZILA-PC. Scene baru menunggu art Codex (F4) |
| Hint kecil | "Lemari · Lemari [E]" di atas objek terdekat | Di atas objek, kecil, hilang saat menjauh | `#zrCue` di `room.js` |

## A. Dialog bawah — `ZDialog`

```js
ZDialog.configure({
  viewport: () => ({ left, top, width, height }), // area gameplay dalam piksel host
  avoid: () => [joystickEl, actionsEl],           // kontrol sentuh yang tidak boleh tertutup
  onAdvance: () => nextLine(),                    // ketuk setelah baris selesai diketik
  hint: () => isTouch ? 'ketuk / A ▸' : 'E / klik ▸',
});
ZDialog.say({ speaker: 'Zila', text, face });     // satu baris, efek mesin tik, ▼ lanjut
ZDialog.bark({ speaker: 'Zila', text, ms: 2600 }); // celetukan, hilang sendiri
ZDialog.hide();
ZDialog.typing; ZDialog.complete(); ZDialog.tap();
```

Perilaku:

- **Ketukan.** Ketukan pertama menyelesaikan baris yang sedang diketik. Ketukan berikutnya
  lanjut ke baris berikut. E, tombol A, dan klik pada kotak mengikuti aturan yang sama.
- **Posisi.** Lebar maksimal 680 px, di tepi bawah viewport gameplay.
  - Landscape sentuh: kotak menyempit di antara joystick dan tombol A. Kalau celahnya
    kurang dari 280 px, kotak naik ke atas kontrol.
  - Portrait: kotak berada di bawah kanvas, di atas deck kontrol.
- **Gerak.** Zila tidak bisa berjalan selama dialog terbuka (`update()` berhenti saat
  `dialog` ada).
- **Teks.** Tinggi kotak tidak berubah selama efek mesin tik (sisa teks dirender transparan).
- **Aksesibilitas.** `prefers-reduced-motion` mematikan mesin tik dan animasi.
  `aria-live="polite"`.

Untuk dipakai di map lain: muat `zdialog.css` dan `zdialog.js`, panggil `configure` dengan
viewport kanvas map tersebut, lalu ganti panggilan bubble lama dengan `say` / `bark`.

## B. Panel tengah

- **Tampilan.** Tema krem hangat dari art kamar: kertas `#fbf1e4`, tinta plum `#3a2229`,
  aksen rose `#c4557a`, bingkai kayu `#c99a7e`.
- **Tutup.** Setiap panel punya tombol tutup bulat di kanan atas atau "Nanti aja". Esc
  juga menutup.
- **Gerak.** Zila diam selama panel terbuka. Sudah diuji: tombol panah ditekan 400 ms saat
  lemari/meja terbuka dan posisi Zila tidak berubah.
- **Laptop.** ZILA-PC sengaja tetap bergaya layar komputer, karena itu layar di dalam dunia.

## C. Scene bergambar

Interaksi yang butuh ilustrasi tidak diganti teks biasa. Daftar aset yang kurang ada di
`AUDIT.md` §3. Brief Codex menyusul setelah karakter master (F1) disetujui.
