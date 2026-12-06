# RASWEB

Website pribadi RASWEB: modern, responsif, dan dwibahasa (Bahasa Indonesia / English).
HTML5 + CSS3 + Vanilla JavaScript, tanpa framework, tanpa backend. Siap untuk GitHub Pages
(`https://rasyudokw-tech.github.io/RASWEB/`). Semua link bersifat relatif, jadi aman di subpath `/RASWEB/`.

## Struktur

```
index.html  about.html  project.html  pricing.html  contact.html
css/   variables.css  style.css  components.css  responsive.css
js/    i18n.js  navigation.js  main.js  projects.js  pricing.js  faq.js  contact.js
assets/images/  assets/icons/  assets/fonts/
sitemap.xml
```

| File | Fungsi |
|---|---|
| `css/variables.css` | Token desain (warna, font, radius, spasi) dan `@font-face` lokal |
| `css/style.css` | Reset, shell aplikasi (sidebar, topbar, footer), layout section |
| `css/components.css` | Tombol, kartu, accordion, tile teknologi, timeline, paket, carousel, modal, form |
| `css/responsive.css` | Breakpoint (mobile ≤767, tablet 768–1023, desktop ≥1024), container query, reduced-motion |
| `js/i18n.js` | Mesin bahasa + seluruh kamus ID/EN. Bahasa disimpan di `localStorage` (`rasweb-lang`) |
| `js/navigation.js` | Topbar, sidebar (rail / terbuka / drawer mobile) dan footer, dirender sekali untuk semua halaman |
| `js/main.js` | Scroll reveal, helper buka/tutup bersama, tile teknologi, link WhatsApp umum |
| `js/projects.js` | Carousel dan modal proyek (project.html) |
| `js/pricing.js` | Detail paket independen, ketentuan umum, link pesan WhatsApp per paket |
| `js/faq.js` | Accordion FAQ |
| `js/contact.js` | Validasi form dan pesan WhatsApp (tidak ada pengiriman otomatis) |

## Cara mengubah konten

- **Teks**: setiap elemen punya `data-i18n="kunci"`. Teks Indonesia ditulis di HTML (default), teks Inggris di
  kamus `en` pada `js/i18n.js`. Ubah keduanya agar tetap sinkron. Nama brand tidak masuk kamus.
- **Harga**: kunci `price.starter`, `price.business`, `price.premium` (ID dan EN berbeda; jangan disamakan).
- **Menambah teknologi** (About): salin satu `<article class="tile" data-tile>` di `about.html`, ganti logo,
  nama, dan kunci `date.*`/deskripsi. Tidak perlu mengubah JavaScript.
- **Nomor WhatsApp dan media sosial**: `NS.config` di bagian atas `js/i18n.js`.
- **Proyek baru**: tambah `<article class="slide">` di carousel `project.html` dan kunci `proj.<id>.*`.

## Catatan

- Font Space Grotesk dan Inter dihost lokal (WOFF2, lisensi OFL di `assets/fonts/`).
- Logo teknologi dari paket `simple-icons` (CC0), lisensi di `assets/icons/`.
- Gambar di `assets/images/` adalah salinan teroptimasi (WebP + JPG); file asli tidak diubah.
- `robots.txt` tidak dibuat: di GitHub Pages proyek (`/RASWEB/`) file itu tidak dibaca mesin pencari.
