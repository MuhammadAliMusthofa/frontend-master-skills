# frontend-master — Design Spec

Tanggal: 2026-11-28
Status: disetujui di sesi brainstorming, menunggu review spec

## 1. Tujuan

Koleksi **vocabulary desain frontend modern**: setiap nama komponen, animasi, atau efek (misalnya `card-stack`, `magnetic-button`, `text-scramble`) menjadi skill Claude Code yang bisa dipanggil langsung saat membangun frontend:

```
/frontend-master:card-stack
```

Koleksi ini tumbuh lewat skill meta `frontend-master:learn-and-update`, yang membedah referensi (link website, gambar, video/GIF, kode, deskripsi) lalu menambah atau memperbarui entri.

**Pengguna:** pemilik repo dan tim, dibagikan lewat repo git sebagai marketplace plugin Claude Code.

**Bukan tujuan (YAGNI):** UI web katalog, sistem rating/versi per entri, sinkronisasi otomatis tanpa git, dukungan framework selain React/Next.js dan vanilla.

## 2. Keputusan utama

| Topik | Keputusan |
|---|---|
| Kemasan | Plugin Claude Code bernama `frontend-master`. Format `nama:skill` hanya berlaku untuk plugin, bukan untuk skill di `~/.claude/skills/`. |
| Struktur | Hibrida: entri vocabulary hanya bisa dipanggil eksplisit (`disable-model-invocation: true`), ditambah satu skill router `vocab` yang boleh auto-trigger dan membaca indeks hasil generate. |
| Sumber isi | Starter set (pecahan Leonardo + vocabulary modern populer), lalu tumbuh lewat `learn-and-update`. |
| Stack kode | Setiap entri berisi resep agnostik + implementasi React/Next.js + Tailwind + implementasi vanilla HTML/CSS/JS. |
| Library | Native dulu (CSS, WAAPI, rAF). Library hanya dari daftar izin: `lenis`, `motion` (Framer Motion), `gsap`, dan dicantumkan di `metadata.deps`. |
| Bahasa isi | Isi entri dalam bahasa Inggris, nama kebab-case bahasa Inggris. Claude tetap menjawab pengguna dalam bahasanya. |
| learn-and-update | Usulkan dulu, lalu tulis setelah pengguna OK. Tanya sebelum commit/push. |
| Distribusi | Repo git terpisah `D:\learning\frontend-master`, dipasang dengan `/plugin marketplace add <repo>` lalu `/plugin install frontend-master`. |
| Leonardo | `frontend-leonardo-ai` dipecah menjadi entri + skill `style-leonardo`. Skill lama dihapus setelah terverifikasi dan dikonfirmasi pengguna. |

## 3. Struktur repo

```
frontend-master/
├── .claude-plugin/
│   ├── marketplace.json        marketplace "frontend-master", satu plugin dengan source "./"
│   └── plugin.json             name: frontend-master, version, description
├── skills/
│   ├── vocab/                  router (auto-trigger)
│   │   ├── SKILL.md
│   │   └── INDEX.md            generated, jangan diedit manual
│   ├── learn-and-update/       meta
│   │   ├── SKILL.md
│   │   └── references/         panduan per jenis input + aturan penamaan
│   ├── style-leonardo/         style
│   │   ├── SKILL.md
│   │   └── assets/starter.html
│   └── <entry-name>/           satu folder per entri vocabulary
│       ├── SKILL.md
│       └── code/               opsional, kalau kode membuat SKILL.md > ~300 baris
├── templates/
│   ├── entry.md                kerangka wajib entri vocabulary
│   └── style.md                kerangka wajib skill style
├── scripts/
│   ├── build-index.mjs         frontmatter semua entri → skills/vocab/INDEX.md
│   └── validate.mjs            validasi struktur seluruh koleksi
├── docs/superpowers/specs/     spec ini
└── README.md                   install, pemakaian, daftar entri
```

Script berjalan dengan Node ≥ 18 tanpa dependensi npm (parser frontmatter YAML sederhana ditulis sendiri, cukup untuk subset yang dipakai template).

### Penamaan dan kategori

- kebab-case, bahasa Inggris, menyebut **apa yang terlihat** (`card-stack`, bukan `cool-cards`).
- Nama yang dicadangkan: `vocab`, `learn-and-update`. Style diawali `style-`.
- `skills/` datar. Kategori adalah metadata dengan nilai: `layout`, `component`, `motion`, `scroll`, `interaction`, `text`, `background`, `navigation`.
- Pola yang mirip masuk ke bagian **Variants** pada entri yang ada. Entri baru hanya dibuat kalau bentuk atau perilakunya jauh berbeda.

## 4. Entri vocabulary

### Frontmatter

```yaml
---
name: card-stack
description: Stack of overlapping cards; the top card swipes/drags away and the next one
  rises with scale+offset. Use for testimonials, onboarding steps, product picks.
disable-model-invocation: true
metadata:
  category: component
  aliases: [stacked-cards, deck, tinder-cards]
  deps: [none]              # subset dari: none, lenis, motion, gsap
  related: [distance-scale-slider, tilt-card]
  sources: ["https://…", "screenshot 2026-11-28"]
  motion-verified: true     # false kalau timing hanya diperkirakan dari gambar
  updated: 2026-11-28
---
```

`description` terdiri dari satu kalimat tentang apa itu dan satu kalimat "Use for…". Teks ini juga dipakai di INDEX.md.

### Bagian wajib (urutan tetap, heading `##`)

1. **What it is**: 2–3 kalimat + diagram ASCII anatomi/state.
2. **When to use / when not**
3. **The numbers**: durasi, easing, jarak, scale, radius, stagger. Setiap angka bertanda *(measured)* atau *(estimated)*.
4. **Recipe**: logika agnostik (state, event, properti yang dianimasikan).
5. **React / Next.js + Tailwind**: komponen siap tempel (`"use client"`, props yang bisa diatur).
6. **Vanilla HTML/CSS/JS**: satu file yang bisa dijalankan.
7. **Accessibility & reduced motion**
8. **Mobile & performance**
9. **Variants**
10. **Verify**: state/posisi yang harus di-screenshot dan apa yang harus terlihat.

### Aturan isi

- Target ≤ ~300 baris per SKILL.md. Kode panjang dipindah ke `code/` dan dirujuk dari SKILL.md.
- Animasikan `transform`/`opacity` sebisa mungkin. Setiap efek punya fallback `prefers-reduced-motion`.
- Jangan pakai nama, logo, aset, copy, atau font berbayar milik situs referensi. Ambil pola dan angkanya saja; font diganti alternatif gratis.

### Perilaku saat dipanggil

Claude membaca entri lalu mendeteksi stack proyek: jika `package.json` memuat `react`/`next`, pakai versi React; selain itu vanilla. Setelah itu Claude membangun dengan design token proyek (warna/font yang sudah ada) dan menjalankan langkah *Verify*.

## 5. Router `vocab`

- **Auto-trigger** pada permintaan frontend yang menyebut komponen, animasi, atau efek, serta saat dipanggil eksplisit.
- **Alur:** baca `INDEX.md` → cocokkan dengan nama, alias, dan description → baca 1–3 entri teratas dari `../<name>/SKILL.md` → bangun. Kalau ada beberapa yang sama kuat, tampilkan pilihannya dan tanyakan.
- **Tidak ada yang cocok:** bangun dari pengetahuan umum, lalu tawarkan `learn-and-update` untuk menjadikannya entri.
- **Tanpa argumen:** tampilkan katalog per kategori.

### Format INDEX.md (generated)

```
## component
- card-stack — Stack of overlapping cards; … — aliases: stacked-cards, deck — deps: none
```

Ada satu bagian `## styles` yang berisi daftar skill `style-*`. Header file berisi peringatan "generated by scripts/build-index.mjs" beserta jumlah entri.

## 6. Skill style

- `style-<name>/SKILL.md` boleh auto-trigger (jumlahnya sedikit), contohnya "gaya Leonardo".
- **Isi wajib:** DNA desain (5–7 poin), design tokens (warna, font + pengganti gratis, skala tipe clamp, radius, easing, blok `@theme` Tailwind v4), **resep halaman** (urutan section → entri vocabulary per section), aturan integrasi (satu scroll engine, satu loop rAF, mode statis di mobile/reduced motion), dan gotcha khusus style itu.
- Style **merujuk** entri dan tidak menyalin kodenya. `assets/starter.html` boleh menjadi contoh terintegrasi.

## 7. `learn-and-update`

Deskripsinya sempit: terpicu oleh `/frontend-master:learn-and-update …` atau kalimat seperti "pelajari ini dan masukkan ke frontend-master".

1. **Cari repo:** urutan: (a) env `FRONTEND_MASTER_REPO`; (b) plugin root skill ini sendiri (dua folder di atas base directory skill) kalau berisi `.git` dan `scripts/validate.mjs` — ini berlaku saat plugin dimuat langsung dari repo (`--plugin-dir` atau junction di `~/.claude/skills/frontend-master`); (c) tanya path ke pengguna. Jangan pernah menulis ke `~/.claude/plugins/cache`. Jalankan `git pull` (kalau ada remote) sebelum menulis.
2. **Bedah input:**
   - **URL:** buka di browser yang tersedia; screenshot di beberapa posisi scroll + state hover; baca DOM, computed style, `@keyframes`, transition, dan library yang dimuat. Angka → *measured*.
   - **Gambar:** analisis visual (layout, spacing, radius, warna, tipe). Angka → *estimated*, `motion-verified: false`.
   - **Video/GIF:** ekstrak frame dengan ffmpeg kalau tersedia untuk timing/easing kasar (*estimated*). Tanpa ffmpeg diperlakukan seperti gambar.
   - **Kode / teks:** ekstrak pola dan angka langsung.
3. **Cocokkan dengan INDEX.md:** setiap pola ditandai `new` / `update` / `variant` / `exists`. Referensi berupa satu situs utuh dengan gaya khas → usulkan juga `style-<name>`.
4. **Usulan (berhenti di sini):** tabel berisi nama · kategori · aksi · ringkasan · measured/estimated. Pengguna memilih, mengganti nama, atau membuang.
5. **Tulis** dari template. Saat update, angka *measured* tidak boleh ditimpa angka *estimated*. Tambahkan `sources` dan perbarui `updated`.
6. Jalankan `node scripts/build-index.mjs` lalu `node scripts/validate.mjs`, dan perbaiki sampai lolos.
7. **Laporkan** perubahan, lalu tanya sebelum commit/push. Setelah push, ingatkan untuk menjalankan `/plugin marketplace update`.

`references/`: `inspect-website.md` (checklist pengukuran), `inspect-media.md` (gambar/video/frame), `naming.md` (aturan nama, kategori, kapan menjadi variant).

## 8. Validasi (`validate.mjs`)

Gagal (exit 1) jika:
- Folder skill tanpa `SKILL.md`, atau `name` ≠ nama folder.
- Nama tidak kebab-case, duplikat, atau bentrok dengan alias entri lain.
- Entri vocabulary tidak punya `disable-model-invocation: true`, `metadata.category` di luar daftar, atau `deps` di luar daftar izin.
- Salah satu dari 10 heading wajib hilang atau urutannya salah.
- `related` atau rujukan entri di skill style menunjuk entri yang tidak ada.
- `INDEX.md` tidak sinkron dengan frontmatter (cek dengan menjalankan build ke memori lalu membandingkan).

Peringatan (exit 0): SKILL.md > 300 baris, `sources` kosong.

## 9. Starter set

**Fase 1 — pecahan `frontend-leonardo-ai` (18 entri + style):**

| Kategori | Entri |
|---|---|
| scroll | `smooth-scroll`, `scroll-scrub-stage`, `scroll-reveal`, `typographic-tunnel`, `depth-warp-gallery`, `scale-in-media`, `focus-scale-rows` (variant: skewed banner) |
| component | `hex-prism-carousel`, `pill-tabs`, `masonry-prompt-cards`, `distance-scale-slider`, `tombstone-card` |
| interaction | `gooey-button`, `conic-ring-button` (variant: press-scale) |
| navigation | `liquid-glass-header` |
| text | `typewriter-pill`, `fit-text` |
| motion | `velocity-marquee` |

`style-leonardo` dibuat dari `SKILL.md`, `design-tokens.md`, dan `scroll-engine.md` lama beserta `assets/starter.html`. Angka *measured* dari skill lama dipertahankan.

**Fase 2 — vocabulary modern (12 entri):** `card-stack`, `magnetic-button`, `text-scramble`, `split-text-reveal`, `bento-grid`, `spotlight-card`, `tilt-card`, `cursor-follower`, `horizontal-scroll-section`, `parallax-layers`, `animated-counter`, `grain-overlay`. Sumber berupa pengetahuan umum, angka bertanda *estimated* kecuali ada referensi.

## 10. Pengujian

1. `validate.mjs` dan `build-index.mjs` lolos.
2. **Setiap entri:** kode vanilla diekstrak menjadi halaman HTML lalu di-screenshot di 1440×900 dan 390×844, plus state dari bagian *Verify*. Console harus bersih. Versi React dicek dengan `next build` di proyek scratch yang memuat semua komponen.
3. **Plugin:** `/plugin marketplace add D:\learning\frontend-master` → `/plugin install frontend-master`. Pastikan `/frontend-master:card-stack`, router `vocab`, dan `learn-and-update` tersedia; router menemukan entri dari permintaan yang tidak menyebut nama.
   Uji cepat tanpa install permanen: `claude -p --plugin-dir D:\learning\frontend-master "<prompt>"`. Mode pengembangan permanen (opsional, butuh izin): junction `~/.claude/skills/frontend-master` → repo, dimuat sebagai `frontend-master@skills-dir`.
4. **Leonardo:** bangun halaman starter dengan `style-leonardo`, lalu bandingkan screenshot dengan versi skill lama di posisi scroll yang sama. Setelah cocok dan pengguna setuju, hapus `~/.claude/skills/frontend-leonardo-ai`.
5. **learn-and-update:** uji dengan satu URL nyata dan satu screenshot sampai entri tertulis dan validasi lolos.

## 11. Langkah di luar repo (perlu izin pengguna)

- Membuat repo remote (GitHub) dan push pertama.
- Menghapus skill lama `frontend-leonardo-ai`.
- Menyetel env `FRONTEND_MASTER_REPO` di mesin pengguna.
