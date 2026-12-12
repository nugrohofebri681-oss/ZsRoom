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
| #114 | arsip R2 (frame utuh dari master R1) | tidak ada (hanya `art/submissions/`) | sumber frame runtime `assets/popup/minum-sedotan-tall-l/` di #115 |
| #115 | engine popup terbaru dan semua art runtime | – | branch integrasi untuk Batch P |

**Tidak ada duplikasi P01A di runtime.**
- Satu salinan runtime ada di #115: 21 frame 960×720 yang dikecilkan dari R2 #114.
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
| **P-A Konsumsi** | 1 gelas representatif, 2 cone, 3 sundae | minum 12–20 · jilat 8–12 per tahap · suap 8–12 per tahap | – | lihat §4 |
| **P-B Makeup** | 4 makeup & lipstik | lipstik 6–8, pola sama untuk alat lain nanti | P-A A1 disetujui (gaya) | |
| **P-C Kamar** | 5 kasih camilan Oyen, 6 buka hadiah, 7 buket bunga | 6–10 per adegan | P-A A1 disetujui (gaya) | |
| **P-E Ikon & kondisi** | 8 ikon inventory dan kondisi produk | gambar diam | – (paralel) | |
| **P-D Duduk** | 9 pose duduk universal | gambar diam per arah | – (paralel) | |

Aturan bersama: kontrak frame utuh `CODEX_KONTRAK_P1_4.md` §0, outfit `original` dulu, Draft PR ke `claude/p1_4-adegan-oyen`, `status: "review"`, `approved: false`.

## 4. Daftar tugas Codex berikutnya

1. **P-A1** gelas representatif `minum-sedotan-gelas`:
   - cup tall Mixue netral, satu paket untuk M/L dan `shake`;
   - idle 2 (kedip), minum 12–20.
2. **P-A2** `makan-jilat-cone`:
   - idle per tahap (`idle@penuh`, `@sebagian`, `@hampir`, `@habis`);
   - klip `jilat` (boleh per tahap); jilatan terakhir menggigit cone.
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

Sesudah Batch P: K2 (outfit lain, #111), K1 (aktivitas kamar lama, #110), T1 (Jogja/Sabang, #112), T2 (Bromo/Bali, usulan). Semuanya memakai frame utuh.
