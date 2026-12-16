# Rencana produksi Batch P dan dependensi PR (P1.4 R2)

Tanggal: 2026-12-12. Engine: ZAdegan di #115, tanpa perombakan lagi. Pekerjaan berikutnya adalah produksi art, integrasi, dan penyempurnaan.

## 1. Dependensi PR

```
main
 └─ … #100 (mixue-r2-runtime) ← #102 (mixue-katalog) ← #103 (art katalog, Codex) ← #104 (P1.3 integrasi Mixue)
                                                                                     ├─ #105 (P1.4 inventory + engine)
                                                                                     │    ├─ #115 (ZAdegan, engine popup terbaru)  ← art Batch P masuk ke sini
                                                                                     │    ├─ #114 (P01A R2, arsip art Codex)
                                                                                     │    └─ #113 (P01A R1 berlayer, arsip)
                                                                                     ├─ #106 (regresi uji lama)
                                                                                     └─ #109 (Q: aktivitas lama tanpa animasi paksa)
```

| PR | Peran | Tumpang-tindih file (di luar `docs/` dan `art/submissions/`) | Catatan |
|---|---|---|---|
| #104 | basis Mixue P1.3 | – | |
| #105 | inventory, save/load, ZSeni, ZPopup | dengan #115 (memang bertumpuk), #109 dan #113 | |
| #106 | uji saja (`test-interactions`, `test-rc1`) | tidak ada | merge bersih ke #115 (dicek dengan `git merge-tree`) |
| #109 | aktivitas lama tanpa animasi paksa | `index.html` dengan #105/#115 | satu konflik sepele: keduanya menambah tag `<script>` di akhir halaman. Selesaikan dengan menyimpan ketiga tag |
| #113 | arsip R1 | `assets/popup/manifest.json` dengan #115 | **jangan di-merge**. Manifest-nya mendaftarkan adegan berlayer `konsumsi-sedotan`, yang sudah diganti |
| #114 | arsip R2 (frame utuh dari master R1) | tidak ada (hanya `art/submissions/`) | arsip; salinan runtime lamanya kini di `art/arsip/p1_4/p01a-r2-tall-l/` |
| #115 | engine popup terbaru dan semua art runtime | – | branch integrasi untuk Batch P |

**Tidak ada duplikasi P01A di runtime.**
- Satu paket runtime di #115: `minum-sedotan-gelas` (gelas netral, Codex PR #121, 22 frame 960×720) untuk semua minuman sedotan.
- Salinan R2 lama dipindah ke `art/arsip/p1_4/p01a-r2-tall-l/` (tidak dimuat game).
- R1 (#113) dan R2 (#114) tetap sebagai arsip di `art/submissions/`.
- Frame hasil perataan Claude sebelumnya sudah diganti dengan frame R2 Codex, dan skripnya dihapus.

Urutan merge yang disarankan, bila pemilik memutuskan:
1. #106 dan #109 ke #104;
2. #105 ke #104;
3. #115 ke #105.

#113 dan #114 ditutup sebagai arsip setelah #115 diterima. **Tidak ada yang di-merge ke main tanpa keputusan pemilik.**

## 2. Gerbang yang berlaku
- Adegan tampil untuk pemain hanya bila `status: "lolos"` (review Claude) **dan** `"approved": true` pada adegan itu (diisi pemilik). Diuji di `test-adegan` R10.
- `?seni=review` menampilkan adegan `review` dan `lolos` untuk review.
- `?seni=sementara` tetap mode uji stand-in engine lama.
- `approved:false` di tingkat manifest tidak diubah.

## 3. Pembagian Batch P (keputusan Claude)

Urutan pemilik dipertahankan. Item yang sejenis digabung agar satu kali brief cukup.

| Batch | Isi (urutan pemilik) | Frame (kira-kira) | Bergantung pada | Issue |
|---|---|---|---|---|
| **P-A Konsumsi** | 1 gelas representatif, 2 cone, 3 sundae | minum 12–20 · gigit 8–12 per tahap · suap 8–12 per tahap | – | lihat §4 |
| **P-B Makeup** | 4 makeup & lipstik | lipstik 6–8, pola sama untuk alat lain nanti | P-A A1 disetujui (gaya) | |
| **P-C Kamar** | 5 kasih camilan Oyen, 6 buka hadiah, 7 buket bunga | 6–10 per adegan | P-A A1 disetujui (gaya) | |
| **P-E Ikon & kondisi** | 8 ikon inventory dan kondisi produk | gambar diam | – (paralel) | |
| **P-D Duduk** | 9 pose duduk universal | gambar diam per arah | – (paralel) | |

Aturan bersama: kontrak frame utuh `CODEX_KONTRAK_P1_4.md` §0, outfit `original` dulu, Draft PR ke `claude/p1_4-adegan-oyen`, `status: "review"`, `approved: false`.

## 3b. Status produksi (Batch P lengkap: PR #121–#132)

| Batch | Scene | Status | Sambungan engine |
|---|---|---|---|
| P-A1 #116 | `minum-sedotan-gelas` | **terintegrasi** dari PR #121, review visual Claude lolos, `status: "review"`, `approved: false` menunggu pemilik | semua minuman sedotan (tall + shake, M + L): 34 kombinasi diuji |
| P-A2 #116 | `makan-cone` | **terintegrasi** dari PR #122 revisi (Policy R: digigit, reaksi ngilu), `approved: false` | siap: tool `jilat` → klip `gigit` + tahap visual (R11) |
| P-A3 #116 | `makan-sendok-sundae` | **terintegrasi** dari PR #123, `approved: false` | siap: `sendok` + tahap visual |
| P-C1 #118 | `kucing-camilan` | **terintegrasi** dari PR #125, `approved: false` | siap: verb `berikan` di kamar (R16) |
| P-B #117 | `makeup-lipstik` | **terintegrasi** dari PR #127, `approved: false` | siap: verb `pakai` di kamar (R16) |
| P-C2 #118 | `buka-kado` | **terintegrasi** dari PR #128, `approved: false`; `idle@dibuka` = frame `buka-07` | siap: verb `buka` di kamar (R16) |
| P-C3 #118 | `bunga-cium` | **terintegrasi** dari PR #129, `approved: false` | siap: verb `cium` di kamar (R16) |
| P-E #119 | ikon + kondisi | **terpasang** dari PR #126: item dasar per kondisi, King Cone / Oreo Sundae per tahap, gelas kosong = gelas netral | ikon memakai `ZItem` (art item) |
| P-D #120 | pose duduk | **terpasang** dari PR #124: `inti/duduk.js` (ZDuduk), meja belajar + meja Mixue | dipasang Claude setelah art lolos |
| Acuan #130 | ekspresi Zila | **terintegrasi** (acuan acting Policy R, disetujui pemilik sebagai referensi) | — |
| #131 / PR #132 | 15 potret UI | **terpasang**: HUD, popup, dialog RPG (`ZUI.potret`, `ZUI.exprDari`) | gerbang sama dengan scene |

Urutan yang disarankan untuk Codex: A2 → A3 → C1 → B → C2 → C3; P-E dan P-D paralel. **Satu Draft PR per scene**, agar review dan integrasi cepat. Begitu art berstatus `review` masuk manifest, aktivitasnya langsung bisa dimainkan di `?seni=review`, tanpa kerja engine tambahan.

## 4. Daftar tugas Codex berikutnya

1. ~~**P-A1** gelas representatif `minum-sedotan-gelas`~~: selesai (PR #121, terintegrasi di #115).
2. **P-A2** `makan-cone`:
   - idle per tahap (`idle@penuh`, `@sebagian`, `@hampir`, `@habis`);
   - klip `gigit` (boleh per tahap): Zila **menggigit** es krimnya (Policy R); gigitan terakhir menghabiskan cone.
3. **P-A3** `makan-sendok-sundae`:
   - idle per tahap;
   - klip `suap` 8–12 frame;
   - `habis` berupa cup kosong.
4. **P-B** `makeup-lipstik`: idle 2, oles 6–8.
5. **P-C1** `kucing-camilan`: Zila dan Oyen dalam satu ilustrasi, seperti popup Oyen.
6. **P-C2** `buka-kado`: tertutup → pita → tutup → jepit diangkat.
7. **P-C3** `bunga-cium`: cium buket 5–6 frame; varian layu menyusul.
8. **P-E**:
   - ikon 512 dan art meja untuk 9 item dasar;
   - ikon kondisi cone dan sundae (penuh / sebagian / hampir / habis);
   - minuman opak: cukup penuh dan kosong.
9. **P-D** pose duduk universal: arah `up` dan `down` dulu, dengan pivot pinggul dan garis oklusi.

Audit gameplay: `docs/p1_4/AUDIT_GAMEPLAY_BATCH_P.md`. Sesudah Batch P: K1 (10 aktivitas kamar, Pink original, brief `docs/p1_4/BRIEF_BATCH_K1.md`, #110), K2 (outfit lain, #111, menunggu tinjauan pemilik), T1 (Jogja/Sabang, #112), T2 (Bromo/Bali, usulan). Semuanya memakai frame utuh.
