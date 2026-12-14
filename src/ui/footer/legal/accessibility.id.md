# Pernyataan Aksesibilitas

_Terakhir ditinjau: Desember 2026_

## Status kesesuaian

Sparkbench dibuat untuk memenuhi **Web Content Accessibility Guidelines (WCAG) 2.2 pada Level AA**.

## Yang sudah kami lakukan

- **Akses keyboard**: setiap kontrol, menu, dan dialog bisa dipakai hanya dengan keyboard, dengan garis fokus yang jelas dan tidak pernah tertutup konten lain. Setiap halaman diawali tautan "Lompat ke Meja Kerja".
- **Meja Kerja 3D**: kamu bisa memasang, memilih, memindahkan, dan menyambungkan kabel komponen dari keyboard, dan komponen rangkaian dicantumkan di samping Meja Kerja, jadi tidak ada yang bergantung pada mouse atau penyeretan. Tampilan skema menampilkan rangkaian yang sama dalam 2D.
- **Pembaca layar**: setiap halaman punya judul sendiri, satu judul utama, dan landmark berlabel; setiap kontrol punya nama, dan perubahan seperti hasil simulasi, kesalahan, dan pekerjaan yang tersimpan diumumkan saat terjadi.
- **Warna dan kontras**: teks memiliki kontras minimal 4,5:1 dengan latarnya, serta kontrol, ikon, dan garis fokus minimal 3:1, baik di tema terang maupun gelap. Tidak ada informasi yang hanya disampaikan lewat warna.
- **Tema**: Sparkbench mengikuti pengaturan terang atau gelap di perangkatmu, dan menghormati Tema Kontras Windows.
- **Gerakan**: animasi singkat, dan dimatikan saat perangkatmu meminta pengurangan gerakan.
- **Zoom dan tata letak ulang**: halaman menata ulang diri di layar sempit dan saat diperbesar hingga 400%, dan jarak teks bisa diubah tanpa kehilangan konten.
- **Ukuran target**: setiap kontrol berukuran minimal 24 kali 24 piksel, dan minimal 44 kali 44 di layar sentuh.
- **Bahasa**: bahasa halaman diberitahukan ke pembaca layar, dan mengikuti pilihanmu antara Inggris, Jerman, Prancis, Spanyol, Portugis (Brasil), Italia, Belanda, Polandia, Turki, Indonesia, Swedia, Denmark, Norwegia (Bokmål), dan Wales.
- **Diperiksa otomatis**: setiap bagian dan dialog diperiksa dengan mesin aksesibilitas axe-core, terhadap WCAG 2.2 A dan AA, di mode terang dan gelap, oleh pengujian menyeluruh, dan penggunaan keyboard diperiksa di browser sungguhan.

## Keterbatasan yang diketahui

- Meja Kerja 3D membutuhkan browser dengan WebGPU atau WebGL 2. Tanpa itu, Meja Kerja akan memberi tahu, dan pelajaran, kuis, serta pustaka tetap berfungsi.
- Adegan 3D itu sendiri bagi pembaca layar hanyalah gambar: isinya dibaca dari daftar komponen, panel properti, dan skema.

## Umpan balik

Jika ada yang sulit digunakan, mohon [buka isu di GitHub](https://github.com/adrianeyre/sparkbench/issues) dengan menjelaskan apa yang ingin kamu lakukan, beserta browser dan teknologi bantu yang kamu pakai. Kami berusaha membalas dalam 5 hari kerja.
