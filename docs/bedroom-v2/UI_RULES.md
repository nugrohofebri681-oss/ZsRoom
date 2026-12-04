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
ZDialog.say({ speaker: 'Zila', expr: 'senang', text: 'Hehe, lucu yaa.' }); // mesin tik, ▼ lanjut
ZDialog.bark({ speaker: 'Zila', expr: 'capek', text, ms: 2600 });         // celetukan, hilang sendiri
ZDialog.say('Baris polos.');                     // = pembicara yang sama, expr 'netral'
ZDialog.speaker('ibu', { name: 'Ibu', who: 'ibu' });  // daftarkan NPC baru (potret: crest dulu)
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

- **Potret (P1).**
  - Potret pembicara ada di kiri kotak: 96 px di desktop, 64 px di HP. Untuk bark: 56 / 44 px.
  - Nama ada di tag atas, teks di kanan.
  - Ganti ekspresi antarbaris = cross-fade 180 ms di bingkai yang sama. Ganti pembicara =
    langsung tukar.
  - Ekspresi diambil dari `expr` tiap baris. Default `netral`. Kuncinya sama dengan
    Art Bible §8.
  - Gambar diambil dari `ZUI.PORTRAITS[who][expr]`. Kalau belum ada art yang disetujui,
    dipakai crest monogram dengan label ekspresi. Crest ditandai `data-temp="1"` sebagai
    placeholder.
  - Pembicara terdaftar: `zila`, `febri`. Febri tetap crest sampai ada rujukan wajah dari
    pemilik.
  - Data baris: string, atau `{ speaker, expr, text }` di `ZILA_LINES`. Baris objek tetap
    terbaca sebagai teks lewat `String()`, jadi jalur kanvas lama dan log Mixue tidak rusak.
  - Brief art: `CODEX_BRIEF_P1_PORTRAIT.md`.
  - Pratinjau: `tools/p1/dialog-preview.html`.
  - Tes: `node tools/p1/test-p1-dialog.cjs`.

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

## C. Adegan bergambar — `ZScene`

Acuan: popup elus kucing. Modulnya `kamar/zscene.js` + `zscene.css`; adegannya ada di
`kamar/scenes.js`.

```js
ZScene.open({ id, kicker, title, expr, art: { crop: [sx, sy, sw, sh] },
  hotspots: [{ id, label, room: [x, y, w, h], tap(api) {} }],
  actions: [{ id, label, sub, icon, primary, fn(api, btn) {} }] });
api.line(text, expr); api.pop(x%, y%, '♡'); api.state('dark', true); api.layer('glow');
```

- **Kartu.** Kartu krem di tengah layar. Di HP portrait kartu menjadi sheet bawah, dan di
  landscape pendek gambar ada di kiri.
- **Hotspot.** Titik berdenyut minimal 36 px, dengan label saat hover/fokus.
- **Teks.** Teks adegan tampil di dalam kartu, tidak memakai dialog bawah.
- **Keluar.** Tombol tutup, Esc, atau ketuk di luar kartu.
- **Art Codex.** Art dibaca dari `assets/kamar/scene/manifest.json`. Kalau kosong, adegan
  memakai crop kamar berlabel "ART SEMENTARA".

Klasifikasi semua objek ada di `INTERAKSI.md`, dan brief art di `CODEX_BRIEF_AKTIVITAS.md`.
