# My Lovely — Riza & Surya

Website kenangan statis konsep "Keberangkatan Berikutnya": enam bab polaroid, video vertikal, dan arsip foto/video dengan filter, lightbox, dan kenangan acak.

## Struktur

- `index.html` — halaman statis mandiri (CSS/JS inline, tanpa dependensi eksternal)
- `assets-b64/` — media ter-encode base64 (foto WebP, video MP4, poster); `index.html` men-decode-nya di browser menjadi blob, jadi tidak perlu file binary di repo

## Deploy (GitHub Pages)

Upload seluruh isi folder ini ke root repo, lalu aktifkan **Settings → Pages → Deploy from a branch → main / (root)**.

Catatan: repo publik berarti siapa pun bisa melihat dan mengunduh foto/video di dalamnya.
