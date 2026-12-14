## title

Tukar saklar PNP

## summary

Transistor PNP menyakelar di sisi +. Banyak transistor PNP kecil melakukan tugas yang sama.

## complete

Saklar PNP-mu bekerja. Basis mulai tinggi, jadi LED mati. Tombol menarik basis ke rendah, arus mengalir keluar dari basis, dan LED menyala. BC557, BC558, BC327, 2N2907, 2N4403, S8550, atau 2N5401 semuanya bisa melakukan tugas ini.

## step:add-pnp

Tambahkan **transistor PNP** kecil. **BC557** adalah awal yang bagus. **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** atau **2N5401** juga bisa. Emitornya (E) ke kabel merah. Basisnya (B) ke antara dua resistor 10 kΩ. Kolektornya (C) ke dekat resistor LED. Tekan **Jalankan**. LED tetap mati.

## step:add-button

Tambahkan **tombol tekan** dari resistor 10 kΩ bagian bawah ke kabel hitam. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. Basis ditarik ke rendah, dan LED menyala.

## hint:needs-pnp

Seret transistor PNP kecil dari laci **Komponen**. BC557 adalah pilihan yang baik.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:emitter-not-to-plus

Emitor (E) PNP ke +. Letakkan di kolom kabel merah.

## hint:base-not-to-divider

Basis (B) harus berbagi kolom dengan titik di antara dua resistor 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) harus berbagi kolom dengan resistor LED.

## hint:led-on-too-soon

LED menyala sebelum tombol ditekan. Periksa kaki-kaki PNP: emitor ke +, basis ke resistor.

## hint:needs-button

Seret tombol tekan dari laci **Komponen**.

## hint:led-current

Arus LED belum tepat.

## hint:led-off

LED mati. Tahan tombol dengan **Tekan dan tahan**.

## deeper:pairs

Banyak transistor PNP punya pasangan NPN dengan ukuran dan penguatan yang sama. BC557 berpasangan dengan BC547, BC327 dengan BC337, dan 2N2907 dengan 2N2222. Sepasang transistor memungkinkanmu membangun rangkaian yang mendorong dan menarik.
