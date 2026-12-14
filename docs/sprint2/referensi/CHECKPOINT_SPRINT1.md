# Checkpoint integrasi Sprint 1

Status review per 14 Desember 2026, berdasarkan branch `claude/p1_4-adegan-oyen` commit `bd479bb` dan data GitHub PR. Keenam paket diterima pemilik untuk checkpoint dan masih berupa Draft PR dengan approval visual `false`. [Laporan penutupan Claude](../../sprint1/LAPORAN_PENUTUPAN_SPRINT1.md)

| PR | Artefak | Jalur |
|---|---|---|
| [#163](https://github.com/nugrohofebri681-oss/ZsRoom/pull/163) | Revisi 27 PNG shake dan Lemon Americano | Builder M1, 9/9 dalam QA gabungan |
| [#164](https://github.com/nugrohofebri681-oss/ZsRoom/pull/164) | Es jeruk Sabang, 8 cel | Kedai Sabang |
| [#165](https://github.com/nugrohofebri681-oss/ZsRoom/pull/165) | Teh hangat Sabang, 7 cel | Kedai Sabang |
| [#166](https://github.com/nugrohofebri681-oss/ZsRoom/pull/166) | Sate Sabang, 8 cel | Fixture ZAdegan, pemicu menunggu pemilik |
| [#167](https://github.com/nugrohofebri681-oss/ZsRoom/pull/167) | Bakpia Jogja, 7 cel | Fixture ZAdegan, pemicu menunggu pemilik |
| [#168](https://github.com/nugrohofebri681-oss/ZsRoom/pull/168) | Main air Sabang, 6 cel unik | Spot shore, dua ronde |

## Temuan pada rehearsal integrasi

QA terpisah menerapkan diff #163, #164, #165 dan #168 pada `bd479bb`, menjalankan builder M1 dan memeriksa sprite lock 63 file. Aset dan manifest pada branch sumber tetap utuh.

- **M1 lulus 9/9** dengan registry final dan 423 file terdaftar. Audit mempertahankan berkas runtime di jalur kanonis dengan master lama di arsip.
- **T1 resmi 8/11** setelah adegan baru tersedia. T4, T9 dan T10 mengharapkan fallback dengan asumsi adegan belum ada. Kini es jeruk, teh atau shore terbuka karena asetnya memang terpasang. Uji keberhasilan playback tetap lulus.
- Pada salinan tes lokal, masing-masing kasus mengoverride manifest hanya untuk halaman pengujian. T4 mengosongkan `sabang-jeruk`, T9 mengosongkan `sabang-teh`, T10 mengosongkan `sabang-main-air`. Pertahankan ketiga skenario fallback ini saat Claude mengintegrasikan art. Salinan uji dengan fixture terisolasi lulus **11/11**. [Ringkasan ketiga pengujian](hasil-uji.txt). Implementasi dan asetnya tetap sama.

Preview browser per PR mencakup desktop dan emulasi A05, sementara A05 fisik masih terbuka. Artefak master diarsipkan pada `6d94cc6`. [Arsip master](https://github.com/nugrohofebri681-oss/ZsRoom/tree/6d94cc6ab8a88d7af9bf8f686b4d36dc82a25277)
