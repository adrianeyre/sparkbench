## title

Pilih gerbang tiga masukan

## summary

AND tiga masukan hanya menyalakan LED saat ketiga tombol ditahan.

## complete

AND 3 masukan membutuhkan ketiga tombol. Tahan hanya dua dan LED tetap gelap. 74HC10 (NAND) dan 74HC27 (NOR) juga punya tiga masukan, tetapi jawabannya berbeda.

## step:add-chip

Tiga **tombol tekan** beserta resistor 10 kΩ-nya sudah siap. Tambahkan chip gerbang tiga masukan melintasi celah tengah. Misi ini memakai yang AND, yaitu 74HC11. 74HC10 dan 74HC27 berada dalam kelompok yang sama.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan** dan tahan ketiga tombol. LED menyala.

## hint:needs-gate

Seret chip gerbang 3 masukan dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Tahan ketiga tombol, dan periksa apakah chip-nya yang AND (74HC11).

## deeper:wider

Gerbang dengan lebih banyak masukan hanya mengajukan lebih banyak pertanyaan. NAND 3 masukan rendah hanya jika ketiganya tinggi. NOR 3 masukan tinggi hanya jika ketiganya rendah.
