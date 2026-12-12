# Brief Codex — P01A R2: minum dengan sedotan, frame utuh (Workflow Q)

**Status: draf.** Diposting sebagai issue setelah pemilik mereview sampel `minum-sedotan-tall-l`. Kontrak: `docs/p1_4/CODEX_KONTRAK_P1_4.md` §0 (frame utuh). Workflow: `docs/WORKFLOW_SENI.md`.

## Konteks
- P01A R1 (PR #113) **tetap sebagai arsip**. Artwork-nya bagus.
- Untuk gelas L, layer R1 sudah diratakan Claude menjadi 21 frame utuh (`assets/popup/minum-sedotan-tall-l/original/`). Ini sampel review dengan pendekatan popup Oyen.
- Masalah kontak sedotan gelas M **tidak** diselesaikan dengan anchor baru. Yang dibutuhkan adalah ilustrasi minum gelas M yang sudah benar di dalam gambar.

## Yang diminta
1. `minum-sedotan-tall-m` · outfit `original` (Pink kesayangan)
   - Rangkaian frame utuh: Zila memegang gelas tall **ukuran M**, mengangkat, sedotan menyentuh bibir, menyesap (mata terpejam), lalu menurunkan.
   - Kontak tangan–gelas–bibir benar di setiap frame. Jari depan berada di atas gelas.
   - Gelas netral untuk kelompok `tall`: tutup cup, sedotan, isi teh susu dengan boba boleh. Jangan memakai label produk tertentu yang mencolok.
   - Idle: 2 frame (pegang santai + berkedip), seperti popup Oyen.
   - Klip `minum`: jumlah frame bebas (acuan R1: angkat 6 · sesap 8 · turun 6, sekitar 2.100 ms). Tandai frame tempat sesapan terjadi.
2. Opsional, bila pemilik meminta setelah review: varian `minum-sedotan-tall-l` dengan gelas netral yang sama, agar L dan M serasi.

## Format
- `assets/popup/minum-sedotan-tall-m/original/idle-00.webp`, `idle-01.webp`, `minum-00.webp` … — 960×720, transparan. Master boleh lebih besar di `art/submissions/p1_4/p01a-r2/`.
- Entri manifest `item: "dalam-frame"` dengan `klip` (durasi per frame), `status: "review"`, `approved: false`.
- **Jangan mendesain ulang Zila.** Wajah, rambut, jepit bunga pink, proporsi dan outfit Pink sama dengan R1 dan sprite utama V2. Lock 63 sprite harus utuh.

## Gerbang
- `python3 tools/inti/review_seni.py minum-sedotan-tall-m` → 0 hard failure.
- Review visual Claude di game (`?seni=review`, desktop + A05 portrait/landscape), lalu pemilik.
- Draft PR ke `claude/p1_4-adegan-oyen`, contact sheet dan MP4 normal + pelan.
