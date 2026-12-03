# Character Art Bible v2 — Zila & Febri

> **Status: DRAF v2 untuk review pemilik. Belum disetujui sebagai art final.**
> v2 memasukkan keputusan pemilik di PR #59 / Issue #58 (2026-12-03):
>
> - Zila = **95** unit dunia, Febri = **99** unit (+4,2%).
> - Target awal **2,4 kepala**. Belum final sampai lineup duo dan turnaround direview.
> - Pendekatan **head-locked** (kepala, rambut belakang, dan badan dipisah) dipakai untuk
>   prototipe. Cadangannya sheet penuh per outfit.
> - Kontradiksi kanvas v1 (192×272, pivot (96,264), ekspor 256 px → Febri 267 px
>   terpotong) **sudah dibereskan di §3**.
>
> Kode bertanda:
>
> - **[ukur]** diukur dari aset yang ada;
> - **[putus]** sudah diputuskan pemilik;
> - **[P]** provisional: angka kerja yang wajib diuji dengan cara yang ditulis di
>   sebelahnya, lalu dikunci atau diganti.
>
> Dokumen pendamping:
>
> - kontrak produksi untuk Codex: `docs/CODEX_CHARACTER_PRODUCTION_CONTRACT.md`;
> - arah art semua map: `docs/ZSROOM_GLOBAL_ART_DIRECTION.md`;
> - validator: `tools/cek-karakter.py`;
> - overlay dan diagram: `docs/character-spec/`.

Isi:

1. Gaya
2. Skala dunia
3. Kanvas, pivot, bbox
4. Proporsi & anatomi
5. Model sheet 4 arah
6. Palet
7. Shading per cahaya ruangan
8. Ekspresi
9. Kepala, rambut, sambungan leher
10. Animasi
11. Sistem outfit
12. Struktur folder, nama file, manifest
13. Portrait HUD / popup
14. Duo, foto, dan ilustrasi momen
15. Validasi otomatis & checklist visual

---

## 1. Gaya

- **Piksel HD yang dilukis**, sama dengan art kamar (`assets/kamar/latar-kamar-bersih.webp`):
  - kluster piksel 2–3 px pada ekspor runtime;
  - gradasi lembut di dalam bidang;
  - tidak ada anti-alias kabur di garis luar.

  Bukti grid kamar: `docs/og-room/ui/grid-kamar.webp`.
- **Garis luar** cokelat sangat gelap ±`#1c0b0b` [ukur], tidak hitam murni:
  - tebal 2 px pada ekspor runtime (8 px di master 4×);
  - garis dalam (lipatan, poni) memakai warna gelap bidangnya sendiri.
- **Cahaya default**: kiri-atas, hangat. Satu tingkat bayangan dan satu highlight per bidang.
  Variasi per lokasi ada di §7.
- **Bayangan kaki** digambar kode, bukan art: elips `#211523`, alpha 0,18, 38×10 unit dunia,
  di pivot. Sama untuk semua karakter.
- Dilarang:
  - wajah ilustrasi AI resolusi tinggi di atas badan piksel;
  - blur gaussian;
  - tekstur kertas/noise;
  - teks atau logo di baju;
  - cermin otomatis kiri↔kanan untuk Zila (jepit/poni asimetris).

## 2. Skala dunia

| Hal | Nilai | Status |
|---|---|---|
| Tinggi Zila | **95 unit** (koordinat latar 1536×1024) | [putus] |
| Tinggi Febri | **99 unit** (+4,2%) | [putus] |
| Skala bersama | **2,586 px per unit** (= 256 / 99), sama untuk keduanya | [putus, turunan] |
| Tinggi gambar Zila | 95 × 2,586 = **246 px** | turunan |
| Tinggi gambar Febri | **256 px** | turunan |
| Ukuran tampil nyata | ±50 px CSS di desktop 1280×720, ±65 px di HP portrait, ±40 px di HP landscape | [ukur] |
| Kerapatan | 256 px runtime ≈ 3,9× tampilan portrait HP, cukup untuk DPR 3 | turunan |

**Aturan tanpa skala seragam.**

- Febri **tidak** dibuat dengan memperbesar Zila 4,2%. Kalau begitu kepalanya ikut besar.
- Pada kedalaman yang sama, **tinggi kepala keduanya sama**. Selisih 10 px (±4 unit)
  dibagi ke leher, badan, dan kaki Febri (§4).
- Rendering game memakai satu konstanta `PX_PER_UNIT` untuk semua karakter. Ukuran tampil
  datang dari tinggi piksel yang sudah berbeda di art, bukan dari faktor skala per
  karakter.
- Konsekuensinya, kode yang sekarang menulis tinggi per karakter harus diseragamkan saat
  art baru masuk:
  - Bromo memakai `person==='z'?95:100` (`bromo.js`, `navigation.js`);
  - Jogja/Sabang memakai 95 untuk Febri (`navigation.js`);

  Detail ada di `ZSROOM_GLOBAL_ART_DIRECTION.md` §6.

## 3. Kanvas, pivot, bbox (pengganti kontradiksi v1)

v1 menulis kanvas 192×272, pivot (96,264), dan "ekspor 256 px tinggi". Dengan Febri 104
unit, ia akan tergambar 267 px. Pivot di y = 264 berarti puncak kepala di y = −3,
**terpotong**. v2 menggantinya dengan:

| Hal | Nilai | Status |
|---|---|---|
| Kanvas runtime | **224 × 272 px**, sama untuk semua frame, arah, lapisan, dan kedua karakter | [P] uji: lineup + validator |
| Kanvas master | **896 × 1088 px** (tepat 4×). Dilukis di sini, diturunkan dengan nearest-neighbor ke runtime | [P] |
| Pivot | **(112, 264)** runtime / (448, 1056) master: titik tengah di antara kedua telapak, di garis lantai | [putus untuk v2] |
| Tinggi maksimum karakter | **256 px** (Febri), dari y = 8 sampai 264 | turunan |
| Tinggi Zila | **246 px**, dari y = 18 sampai 264 | turunan |
| Margin | ≥ **4 px** kosong di semua sisi, termasuk saat rambut berayun / langkah terlebar | [P] |
| Area bawah | y 264–272 (8 px) kosong untuk tumit, bayangan, dan toleransi | — |

**Kenapa lebar 224?** Rasio lebar/tinggi tertinggi di sprite sekarang ±0,77 [ukur]:

- Untuk Zila: 246 × 0,77 ≈ 190 px. Ditambah margin 2 × 4 px menjadi 198 px.
- Sisa ±26 px untuk langkah samping dan ayunan rambut di frame jalan kiri/kanan.
- Cara uji: setelah Gerbang 1, jalankan `tools/cek-karakter.py` pada semua frame. Kalau
  frame kiri/kanan gagal di margin, lebar naik ke 240. Ini cuma mengubah konstanta,
  pivot x mengikuti tengah.

**Bbox yang diharapkan:**

- **bawah = 264 ±1**;
- **atas = 18 ±3** (Zila) / **8 ±3** (Febri);
- **tengah telapak x = 112 ±4** (depan/belakang), ±10 untuk kiri/kanan (kaki melangkah);
- ahoge dan helai rambut berayun boleh melewati garis atas maksimal 6 px, tapi tetap di
  dalam margin.

Overlay transparan siap pakai (taruh sebagai layer paling atas saat melukis):

- `docs/character-spec/overlay-{zila,febri}-224x272.png`
- `docs/character-spec/overlay-{zila,febri}-896x1088.png`

## 4. Proporsi & anatomi

**Patokan:** tinggi kepala (puncak rambut tanpa ahoge sampai dagu) = **102,5 px** runtime,
sama untuk keduanya. Diagram: `docs/character-spec/proporsi-zila-febri.png`.

| Landmark (y dari atas kanvas, px runtime) | Zila (95 u) | Febri (99 u) | Catatan |
|---|---|---|---|
| Puncak rambut | 18 | 8 | ahoge tidak dihitung |
| Jepit bunga, pusat (Zila) | ±50 | — | [P] ±31% tinggi kepala dari atas |
| **Garis mata** (tengah iris) | **105** | **96** | 0,854 tinggi kepala dari atas, sama dengan sprite sekarang [ukur] |
| Dagu | 121 | 111 | kepala 102,5 px |
| Bahu (garis atas) | 130 | 121 | leher Zila 9 px, Febri 10 px |
| Pinggang | 164 | 159 | |
| Ujung rambut belakang Zila | ±172 | — | [P] **dikunci** satu panjang untuk semua outfit (sekarang 60–78% tinggi, sumber inkonsistensi) |
| Lutut | 211 | 208 | |
| Telapak | 264 | 264 | |
| **Jumlah kepala** | **2,40** | **2,50** | [P] |
| Lebar kepala + rambut | ±64 px (62% tinggi kepala) [ukur] | ±64 px (kepala sama) | |
| Lebar bahu | ±56 px [P] | ±68 px [P] | Febri lebih lebar agar siluet terbaca beda |
| Panjang kaki (pinggang–telapak) | 100 px | 105 px | |

**Kenapa kepala sama besar, bukan Febri juga 2,4 kepala?**

- Pemilik meminta "ukuran kepala konsisten, badan sedikit lebih tinggi".
- Kalau Febri dibuat tepat 2,4 kepala, kepalanya 106,7 px (+4,2%). Pada ukuran tampil
  50 px, selisihnya 0,8 px CSS, tidak terlihat. Pada foto duo 1440×960, selisihnya
  terlihat.
- **Cara uji [P]:** Gerbang 1 menghasilkan dua lineup dengan siluet yang sama:
  - A: kepala sama 102,5;
  - B: Febri 2,4 kepala.

  Keduanya dipasang di kamar, Mixue, dan satu foto polaroid. Pemilik memilih satu, lalu
  baris ini dikunci.

**Anatomi umum.** Chibi lembut, bukan SD ekstrem:

- tangan cukup mitten dengan jempol (4 jari hanya di portrait/ilustrasi);
- kaki dengan sepatu berbentuk jelas;
- leher terlihat 9–10 px;
- pinggang Zila lebih ramping daripada bahu;
- Febri lebih lurus;
- tidak ada otot;
- pose santai: berat badan sedikit ke satu kaki di idle depan.

**Identitas Zila** (tidak berubah antar-outfit):

- rambut cokelat tua panjang lurus;
- poni rata sedikit menyamping ke kanan-gambar;
- dua helai samping di depan bahu;
- satu ahoge;
- dua jepit bunga pink di atas kepala;
- mata besar cokelat dengan dua highlight (besar kiri-atas, kecil kanan-bawah);
- bulu mata atas tebal;
- blush tipis;
- mulut kecil.

**Identitas Febri** (draf, perlu referensi pemilik):

- rambut hitam/cokelat sangat gelap pendek, poni jatuh ke dahi;
- mata cokelat gelap, sedikit lebih sipit, alis tegas;
- outfit dasar di atlas sekarang: jaket krem, kaus biru, celana gelap, tas selempang.
  **Belum diputuskan** apakah ini kanonik.

## 5. Model sheet 4 arah

Urutan sheet (master 4 × 896 = 3584 × 1088, atau file terpisah):

| Kolom | Arah | Kunci nama | Catatan |
|---|---|---|---|
| 1 | depan (menghadap kamera) | `down` | semua landmark §4 berlaku persis |
| 2 | kiri (profil 3/4 ke kiri layar) | `left` | garis mata sama; jepit dekat terlihat penuh |
| 3 | kanan | `right` | **digambar sendiri**, bukan cermin |
| 4 | belakang | `up` | rambut panjang menutupi punggung sampai y ±172; jepit tetap terlihat |

**Aturan:**

- Semua landmark horizontal (mata, dagu, bahu, pinggang, lutut, telapak) **sama persis di 4
  arah**. Validator mengecek atas dan bawah; mata dan dagu dicek dengan overlay.
- Profil 3/4, bukan profil 90°. Hidung tidak menonjol keluar garis wajah.
- Lebar siluet arah samping ≤ lebar depan + 10%.

## 6. Palet

Diukur dari `lemari-aktivitas-maroon-down.webp` (dikuantisasi 16 langkah, jadi ±8 per
kanal) [ukur]. Dikunci dari turnaround Gerbang 1.

| Peran | Zila | Febri |
|---|---|---|
| Garis luar | `#1c0b0b` | `#1c0b0b` (sama, supaya satu keluarga) |
| Rambut gelap / dasar / terang | `#4a2a2a` / `#5a3a3a` / `#6a3a3a` | [P] `#2a1e26` / `#3a2a34` / `#583848` (sampel kasar ±`#583848`; perlu referensi) |
| Kulit dasar / bayangan | `#f8c8a8` / `#f8b8a8` | [P] sedikit lebih hangat: `#f0bc98` / `#e0a888` |
| Blush | `#f89888` (alpha 60–70%) | tidak ada / sangat tipis |
| Mata iris / gelap | [P] `#7a4a3a` / `#3a2020` | [P] `#4a2e26` / `#22140f` |
| Highlight mata | `#ffffff` | `#ffffff` |
| Jepit bunga / pusat | `#f8a8b8` / [P] `#fff0c8` | — |
| Bayangan umum di kulit/baju | warna bidang digeser ke plum `#5a2c4a` (multiply ±25%) | sama |

- **Outfit:** maksimal 3 warna utama + bayangan + highlight per outfit. Dipilih dari palet
  kamar (rose, plum, krem, cokelat kayu, biru malam).
- **Uji:** validator membandingkan warna dominan rambut/kulit dengan tabel ini (ΔE ≤ 6
  untuk [P], ≤ 4 setelah dikunci).

## 7. Shading per cahaya ruangan

Sprite gameplay dilukis **satu kali** dengan cahaya netral-hangat (kiri-atas). Perbedaan
lokasi diterapkan oleh **tint runtime** (canvas `globalCompositeOperation` multiply + soft
light), bukan sprite per map. Ilustrasi foto/momen (§14) dilukis dengan cahaya lokasinya
sendiri.

| Lokasi | Sumber cahaya (dari latar) | Tint runtime [P] | Rim/bounce |
|---|---|---|---|
| Kamar malam | lampu tidur kuning, kiri | multiply `#f3d9c8` 15% | — |
| Kamar siang | jendela | tanpa tint | — |
| Mixue | lampu toko rata, putih | multiply `#fff2f2` 5% | — |
| D'mentai | putih terang | tanpa tint | — |
| Jogja senja | lampu jalan oranye + langit ungu | multiply `#e8b8a8` 18% | oranye `#ffb070`, sisi kanan, 1 px, alpha 0,35 |
| Sabang siang | matahari tinggi | tanpa tint, bayangan kaki alpha 0,26 | — |
| Bromo fajar | langit biru dingin + matahari rendah | multiply `#c8d0e8` 18% | emas `#ffd890`, sisi kiri |
| Bali Sanur | sunset/sunrise | multiply `#f0c0a8` 15% | `#ffb080` |
| Bali Ubud | hijau siang | multiply `#e4f0d8` 8% | — |
| Bali Uluwatu | sunset tebing | multiply `#f0b8a0` 20% | `#ff9a70` |

**Uji:** screenshot karakter di tiap lokasi, ukuran tampil nyata. Lolos kalau karakter tidak
terlihat "ditempel" (kontras dan suhu warna mendekati objek terdekat di latar) menurut
review pemilik. Nilai tint dikunci per map saat map itu dikerjakan ulang.

## 8. Ekspresi

`netral`, `senang`, `malu`, `fokus`, `capek`, `sedih`, `kaget`.

Kunci ini sama dengan `ZUI.EXPR` di `kamar/ui.js`, jadi lapisan kepala, portrait, dan
ilustrasi memakai nama yang sama.

| Ekspresi | Mata | Alis | Mulut | Blush |
|---|---|---|---|---|
| netral | terbuka normal | datar | garis kecil | tipis |
| senang | melengkung ^ ^ atau terbuka + highlight lebih besar | naik | senyum terbuka kecil | normal |
| malu | sedikit menunduk, pandangan ke samping | naik di tengah | garis bergelombang | **tebal**, + 3 garis kecil |
| fokus | sedikit menyipit | turun di dalam | lurus | tipis |
| capek | setengah tertutup | turun di luar | sedikit terbuka | tidak ada, + bayangan bawah mata 1 tingkat |
| sedih | terbuka, iris turun | naik di dalam | melengkung turun | tipis |
| kaget | terbuka lebar, iris mengecil | naik tinggi | bulat kecil | tidak ada |

**Aturan:**

- Yang berubah hanya mata, alis, mulut, dan blush.
- Garis kepala, rambut, jepit, dan posisi mata **identik**. Validator membandingkan alpha
  kepala antar-ekspresi: selisih piksel di luar area wajah harus 0.
- Kedip: 1 frame mata tertutup, 120 ms, tiap 3–5 detik (acak), semua ekspresi kecuali
  `capek`.

## 9. Kepala, rambut, sambungan leher (head-locked)

Lapisan dan urutan gambar:

| Arah | Urutan dari belakang ke depan |
|---|---|
| down, left, right | `hairback` → `body` → `head` |
| up | `body` → `hairback` → `head` (rambut menutupi punggung) |

- **`head`:** kepala, wajah, poni, jepit, helai samping depan. Kulit dan kepala berakhir di
  **garis potong = dagu + 6 px** (Zila y 127, Febri y 117), di dalam kerah. Hanya helai
  rambut depan yang boleh turun lebih jauh, maksimal sampai pinggang (Zila y 164).
- **`body`:** leher sampai kaki + baju. Leher dimulai di **dagu − 4 px** (Zila 117, Febri
  107). Tumpang tindih 10 px menutupi celah saat kepala bob.
- **`hairback`:** rambut di belakang badan. Panjang dikunci (Zila sampai y ±172). Ikut
  frame jalan (ayunan ±2 px).
- **Offset kepala per frame** ditulis di manifest (`headOffset`), bukan dilukis ulang:
  - down/up: `[0,0] [0,-3] [0,0] [0,-3]`;
  - left/right: `[0,0] [±1,-3] [0,0] [±1,-3]` [P].
- **Setiap outfit wajib** punya kerah/garis leher yang menutup garis potong. Outfit tanpa
  kerah (tank top) memakai potongan kulit leher di `body` dengan warna kulit dasar persis.
- Rambut yang ditentukan outfit (kunciran, topi) masuk lapisan `hat` opsional di atas
  `head`, punya pivot sama.

**Uji:** render 4 frame jalan dengan lapisan terpisah vs gabungan. Lolos kalau:

- tidak ada piksel transparan di area leher pada frame mana pun;
- tidak ada garis putus antara poni dan helai samping.

## 10. Animasi

| Set | Arah | Frame | Irama | Catatan |
|---|---|---|---|---|
| Idle | 4 | 2 (napas) | 0,5 Hz; bahu & kepala turun 1 px di frame 2 | [P] |
| Jalan | 4 | **4**: kontak-kiri, lewat, kontak-kanan, lewat | **8 fps** (sama dengan pink sekarang) | bob kepala `0,-3,0,-3` |
| Lari | 4 | frame jalan dipakai ulang | 12 fps | tanpa sheet baru |
| Kedip | lapisan kepala | 1 | 120 ms tiap 3–5 s | |
| Rambut belakang | 4 | 4, ikut jalan | 8 fps | ayunan 2 px, terlambat 1 frame dari badan |

**Aturan:**

- Frame "lewat" (1 dan 3) harus **identik** kecuali bayangan kaki. Ini mengurangi
  produksi.
- Lebar langkah maksimum ±22 px (depan) / ±30 px (samping) dari pivot x.
- Tidak ada pose duduk/rebahan per outfit (keputusan pemilik). Aktivitas memakai sheet UI.
- **Uji:** GIF/video 3 detik jalan di kamar pada ukuran tampil nyata. Lolos kalau:
  - tidak "berdenyut" (tinggi bbox antar-frame berbeda ≤ 3 px selain bob);
  - kaki tidak meluncur (kecepatan jalan cocok dengan langkah). Cocokkan `speed` di kode
    dengan langkah ×2 per siklus.

## 11. Sistem outfit

- Satu outfit = satu folder `body/<outfit>/` berisi 4 arah × (2 idle + 4 jalan) =
  **24 frame**. Kepala dan rambut belakang dipakai bersama.
- Semua frame outfit memakai kanvas, pivot, dan landmark yang sama.
  - Lengan dan kaki boleh berbeda bentuk karena baju.
  - Siluet badan (bahu, pinggang, telapak) tetap dalam ±3 px dari base.
- Rok/gaun panjang boleh melebar ke bawah, tapi tetap di dalam margin.
- Sepatu boleh berbeda. Telapak tetap di y 264 (hak tinggi tidak dipakai).
- **Kompatibilitas frame:** frame ke-n semua outfit punya posisi kaki dan lengan yang sama
  (dari base mannequin). Ganti outfit di tengah jalan tidak boleh membuat langkah lompat.
- Outfit yang ada sekarang (pink, maroon, casual, dan outfit lemari lain) akan dibuat ulang
  satu per satu di Gerbang 3. Sprite lama tetap dipakai sampai penggantinya lolos.
- **Cadangan [putus]:** kalau head-locked gagal untuk satu outfit (kerah tinggi, hoodie,
  rambut diikat), outfit itu dibuat sebagai sheet penuh dengan kanvas/pivot yang sama, dan
  manifest menandai `"mode": "full"`.

## 12. Struktur folder, nama file, manifest

```text
assets/karakter/
  zila/
    master/turnaround-{down,left,right,up}.png      896×1088, tidak dimuat game
    head/{dir}-{expr}.png                           224×272, + {dir}-blink.png
    hairback/{dir}-{frame}.png                      224×272, frame 0–3
    body/{outfit}/{dir}-{set}-{frame}.png           224×272, set = idle|walk
    portrait/{expr}.png                             512×512 master
    portrait/{expr}-192.webp                        ekspor UI
    manifest.json
  febri/ … (struktur sama)
  _referensi/proporsi-lineup.png                    bukan untuk game
```

Nama file:

- huruf kecil, ASCII, tanpa spasi, pemisah `-`;
- `dir` ∈ `down|left|right|up`;
- frame dimulai dari 0;
- `expr` memakai kunci §8.

```json
{
  "char": "zila", "version": 1, "units": 95, "pxPerUnit": 2.586,
  "frame": [224, 272], "pivot": [112, 264], "master": 4,
  "layers": { "down": ["hairback","body","head"], "left": ["hairback","body","head"],
              "right": ["hairback","body","head"], "up": ["body","hairback","head"] },
  "fps": { "walk": 8, "run": 12, "idle": 2 },
  "headOffset": { "down": [[0,0],[0,-3],[0,0],[0,-3]], "up": [[0,0],[0,-3],[0,0],[0,-3]],
                  "left": [[0,0],[-1,-3],[0,0],[-1,-3]], "right": [[0,0],[1,-3],[0,0],[1,-3]] },
  "outfits": { "base": { "mode": "layered" } },
  "source": "codex-batch-1", "approved": false
}
```

- `approved` hanya diubah ke `true` oleh pemilik.
- Game memuat atlas hasil gabungan. Skrip penggabung dibuat saat Gerbang 2, bukan
  sekarang.

## 13. Portrait HUD / popup

| Pakai | Ukuran tampil | File |
|---|---|---|
| Crest header sheet | 52 px | `portrait/{expr}-192.webp` |
| Bubble micro | 26 px | sama |
| Kartu momen / album | 96 px | sama |

Spesifikasi:

- Master **512×512**:
  - bust 3/4 menghadap sedikit ke kanan layar (Febri: ke kiri, supaya saling hadap di UI
    duo);
  - bahu terlihat;
  - latar transparan.
- **Garis mata di 42% tinggi** [P], kepala (puncak–dagu) 58% tinggi kanvas, dagu di ±66%.
- Gaya piksel HD, kluster 2× lebih halus daripada sprite. Bukan ilustrasi realistis.
- Ekspresi sama persis dengan §8. Jepit, poni, dan warna sama dengan sprite.
- Didaftarkan lewat `ZUI.setPortrait('zila','senang', url)` tanpa mengubah kode UI.
- Sampai disetujui, UI memakai **crest monogram** (Z/F) yang sudah ada.

## 14. Duo, foto, dan ilustrasi momen

Tujuan: Zila dan Febri di sprite gameplay, foto booth, polaroid album, dan ilustrasi momen
**terlihat sebagai orang yang sama**. Diagram: `docs/character-spec/komposisi-duo-polaroid.png`.

### 14.1 Aturan bersama

- **Rasio tinggi selalu 95 : 99** pada kedalaman sama. Tinggi kepala sama (§4).
  - Kalau satu orang lebih dekat ke kamera, skala mengikuti perspektif (§14.7), bukan
    aturan ini.
- **Posisi default: Zila kiri, Febri kanan.** Sama dengan komposit booth Jogja/Sabang
  sekarang. Boleh dibalik kalau pose membutuhkan, tapi konsisten dalam satu set foto.
- **Satu garis tanah:** telapak keduanya di garis yang sama ±2% tinggi gambar (kecuali
  pose gendong/peluk angkat).
- **Tumpang tindih:**
  - badan boleh tertutup ≤ 35%;
  - **wajah tertutup ≤ 10%** (pipi menempel boleh, mata tidak tertutup);
  - jepit Zila selalu terlihat minimal satu.
- **Identitas:** palet §6, jumlah highlight mata, jepit, poni, dan helai samping sama
  dengan sprite. Ilustrasi boleh lebih detail (kluster lebih kecil, 5 jari), tapi tidak
  boleh mengubah warna atau bentuk rambut.
- **Interaksi tangan:** rangkul = lengan Febri di bahu Zila (bukan leher); peluk = dari
  samping atau depan, kepala Zila setinggi dagu-bahu Febri; kecup = pipi atau dahi.
  Konten tetap manis dan sopan.

### 14.2 Berdiri berdampingan (lineup / gameplay)

- Jarak antar-pivot **36–44 unit** saat berdampingan; minimal 28 unit (bahu tidak
  menembus).
- Di gameplay keduanya memakai **sprite yang sama dengan kanvas §3**. Tidak ada sprite duo
  khusus.
- **Urutan gambar berdasarkan y pivot.** Kalau y sama, Febri (kanan) digambar setelah Zila.

### 14.3 Selfie / foto berdua

- **Kamera sedikit dari atas** (10–15°), dipegang Zila (tangan kiri-gambar) atau Febri.
  Satu lengan terpotong frame.
- Kepala keduanya di sepertiga atas. **Selisih ukuran kepala ≤ 5%** (orang yang lebih dekat
  ke kamera boleh +5%).
- Kanvas **1080×1350** (4:5) untuk selfie, **1440×960** (3:2) untuk foto biasa.

### 14.4 Close-up portrait berdua

- Kanvas **1024×1024**:
  - garis mata keduanya di **42%** ±3%;
  - mata Febri boleh 2–4% lebih tinggi (dia lebih tinggi);
  - jarak antar-wajah ≥ 0,2 lebar wajah, kecuali pose menempel.
- Latar blur warna lokasi (bukan foto realistis).

### 14.5 Travel polaroid (album "Foto Kita")

- **Master 1440×960** (3:2), sama dengan latar Bali.
  - Album menampilkan thumbnail 360 px dan polaroid besar `object-fit: contain`.
  - **Area aman 5%** di semua sisi untuk crop.
- Full-body duo:
  - **tinggi Febri 62–72% tinggi foto**;
  - garis tanah di 88–92%;
  - pasangan di tengah ±10% (sepertiga tengah).
- Latar **dari latar map itu sendiri** (dilukis ulang ke 1440×960 atau dipotong), supaya
  foto terasa diambil di tempat yang baru dikunjungi.
- Satu foto = satu `id` stabil di `kamar/album.js`, misalnya `bali-ubud-1`. Nama file
  `assets/{lokasi}/...` tetap; thumbnail di `assets/album/thumb-{id}.webp` (360 px, webp
  q76).
- Caption ditulis di registry album, bukan di gambar. **Tidak ada teks di gambar.**

### 14.6 Ilustrasi momen spesial

- Kanvas **1920×1080** (layar penuh) atau **1440×960** (kartu momen).
- Boleh kamera lebih dramatis (rendah/tinggi ≤ 25°), tapi proporsi tetap 2,4/2,5 kepala.
  Tidak ada versi "realistis 7 kepala".
- Satu fokus emosi. Ekspresi dari daftar §8.

### 14.7 Kedalaman & perspektif

- Gameplay mengikuti **World Camera & Perspective Contract**
  (`ZSROOM_GLOBAL_ART_DIRECTION.md` §2):
  - satu skala dunia: Zila 95 u, Febri 99 u di latar 1536×1024;
  - tidak ada faktor tinggi per map;
  - skala kedalaman default 0, maksimal ±5 % di map luar ruang.
- Bali sekarang menggambar karakter 33 % lebih besar daripada map lain. Ini diperbaiki
  lewat usulan Bali di dokumen itu, bukan dengan mengubah Bible.
- Rasio 95:99 dibandingkan hanya pada y kaki yang sama.
- Ilustrasi foto/momen boleh memakai kamera lebih dekat. Orang yang 1 langkah lebih dekat
  ke kamera boleh +6–10 % tinggi.

### 14.8 Cahaya & warna sesuai map

- Foto dan ilustrasi memakai **arah cahaya dan suhu warna latar lokasinya** (tabel §7),
  dilukis langsung, bukan tint.
- **Bayangan jatuh** sesuai arah cahaya, dengan warna bayangan latar (bukan hitam).
- **Satu rim light** maksimal, dari sumber yang terlihat di latar (lampu jalan, matahari).
- Lulus kalau, ditaruh berdampingan dengan screenshot gameplay di lokasi sama, pemilik
  menilai "orangnya sama, tempatnya sama".

## 15. Validasi otomatis & checklist visual

**Otomatis (`tools/cek-karakter.py`, wajib lolos sebelum review manusia):**

```bash
python3 tools/cek-karakter.py assets/karakter/zila --char zila
```

Yang dicek per file:

| Cek | Batas |
|---|---|
| Kanvas | 224×272 atau 896×1088 tepat |
| Margin | ≥ 4 px di semua sisi |
| Telapak | bawah bbox = 264 ±1 |
| Tengah telapak | x 112 ±4 (±10 untuk file `-left` / `-right`) |
| Puncak rambut | 18 ±3 (Zila) / 8 ±3 (Febri), sehingga tinggi 246 / 256 |
| Lapisan `head` | puncak sama; bawah ≤ pinggang (helai depan); kulit berakhir di dagu + 6 (cek overlay) |
| Lapisan `body` | mulai ≥ dagu − 13 |
| Pulau piksel | tidak ada pulau ≥ 12 px selain karakter (sisa sheet, karakter lain) |
| Tepi alpha | ≤ 12% piksel semi-transparan (10–200) |

- Validator diuji dengan gambar sintetis di `tests/cek-karakter-selftest.py`: frame benar,
  master 4×, terpotong di atas (masalah v1), Zila setinggi Febri, telapak turun 4 px, sisa
  sheet, kanvas lama 192×272, serta lapisan kepala yang benar dan yang ikut membawa leher.
  Sepuluh dari sepuluh kasus memberi hasil yang diharapkan.
- Ditambah nanti, saat ada art pertama: ΔE palet (§6), selisih alpha kepala antar-ekspresi
  (§8), dan konsistensi tinggi antar-frame (§10).

**Checklist visual (pemilik / reviewer):**

1. Lineup Zila + Febri pada kanvas sama di atas overlay. Mata, dagu, bahu, dan telapak
   kena garis?
2. Zila di kamar pada ukuran tampil nyata (desktop 1280×720, HP 390×844, landscape
   800×360). Masih terbaca "Zila"? Jepit dan poni terlihat?
3. Jalan 3 detik. Tidak berdenyut, kaki tidak meluncur, rambut tidak patah di leher?
4. Turnaround: depan/kiri/kanan/belakang orang yang sama? Kanan bukan cermin?
5. Cocok dengan tekstur kamar (kluster, garis, cahaya)? Bandingkan dengan meja dan lemari
   di sebelahnya.
6. Febri di samping Zila: lebih tinggi sedikit, kepala tidak lebih besar?
7. Satu polaroid uji (§14.5) di samping screenshot gameplay lokasi yang sama: orangnya
   sama?
8. Tidak ada sisa sheet, tepi kabur, atau warna di luar palet?

Semua screenshot pembanding yang wajib dikirim ada di kontrak Codex §9.
