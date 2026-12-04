# Rencana integrasi PR #74, #75, #76

**Status: semua PR Draft. Tidak ada yang di-merge ke main sampai pemilik menyetujui rilis.**

```
main
 └─ PR #71  claude/og-bedroom-v2            (Bedroom V2 dasar)
     └─ PR #74  claude/og-bedroom-v2-scenes  (S2–S5 adegan; art disetujui, rilis belum)
         ├─ PR #75  claude/f1-motion-r2-review  (kontrak gerak v2, alat ukur, pratinjau F1)
         └─ PR #76  claude/p1-dialogue-portraits (slot potret dialog P1)
```

## Siapa menyentuh apa

Dibandingkan dengan #74 di 2026-12-04:

| PR | Berkas game | Berkas alat/dokumen |
|---|---|---|
| #75 | `index.html` (2 baris: `P.speed` 110, Shift × 1,5) | `tools/zila-v2/*`, `docs/bedroom-v2/F1_*`, `CODEX_BRIEF_ZILA_V2_FOUNDATION.md`, `CODEX_BRIEF_F1_R3.md`, `CODEX_BRIEF_NEXT.md`, `art/submissions/bedroom-v2-f1/` |
| #76 | `kamar/zdialog.js`, `kamar/zdialog.css`, `kamar/dialog.js`, `kamar/ui.js` (komentar), `room.js` (blok dialog) | `tools/p1/*`, `docs/bedroom-v2/p1/`, `CODEX_BRIEF_P1_PORTRAIT.md`, `UI_RULES.md` |

- **Tidak ada berkas yang disentuh oleh #75 dan #76 sekaligus.**
- Keduanya tidak mengubah `kamar/zscene.*`, `kamar/scenes.js`, `assets/kamar/scene/`, atau kode
  save.
- Art kamar asli dan Sanur tidak disentuh oleh ketiga PR.

## Uji gabungan

- **Cara uji:** branch lokal sementara = #74 (`9913f92`) + merge #75 (`b82645c`) + merge #76
  (`9b3e7cc`). Branch ini tidak di-push.
- **Hasil merge:** tanpa konflik.

| Tes | Hasil di pohon gabungan |
|---|---|
| `node tools/bedroom-v2/test-bedroom.cjs` | 130/130 |
| `node tools/p1/test-p1-dialog.cjs` | 57/57 |
| `node tools/zila-v2/test-f1-preview.cjs` | 22/22 |
| `node tests/og-room-smoke.cjs`, `node tests/og-album.cjs` | lolos |

Semua di Chromium headless, viewport emulasi. Belum diuji di HP fisik.

## Urutan yang disarankan (saat pemilik menyetujui rilis)

1. **Jaga #75 dan #76 tetap mutakhir.** Merge `claude/og-bedroom-v2-scenes` ke masing-masing
   (merge biasa, tanpa rebase atau force-push), lalu jalankan ulang tes masing-masing.
2. **#76 → #74 lebih dulu.** Dialog adalah fitur yang terlihat di kamar dan tidak bergantung
   pada art baru. Crest tetap dipakai sampai potret netral disetujui.
3. **#75 → #74 sesudahnya.** Isinya kecepatan v2 dan alat ukur. Atlas jalan R3 belum ada, jadi
   game tetap memakai renderer OG sebagai cadangan. Kalau pemilik ingin menunda perubahan
   kecepatan, #75 bisa ditahan tanpa memengaruhi #76.
4. Setelah keduanya masuk, jalankan **semua** tes di atas sekali lagi di #74.
5. **#71 lalu #74 ke main**, hanya dengan persetujuan rilis pemilik dan setelah uji HP fisik.

**Aturan:**

- Jangan menyelesaikan konflik dengan "ambil punya sendiri" di `room.js`, `index.html`,
  `kamar/zdialog.*`, atau `kamar/dialog.js`. Gabungkan per baris, lalu uji ulang.
- Baris dialog tetap hanya ada di `ZILA_LINES` (`kamar/dialog.js`).
- Pekerjaan baru (F1 R3, P1 netral, S7) dibuat di branch sendiri dari branch PR yang relevan.
  Jangan menambahkannya ke #74.
