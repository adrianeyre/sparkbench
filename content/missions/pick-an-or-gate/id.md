## title

Pilih gerbang OR

## summary

Chip OR apa pun menyalakan LED saat kamu menahan salah satu tombol.

## complete

Chip OR menyalakan LED saat salah satu tombol ditahan. Bel pintu dengan dua pintu bekerja dengan cara ini. 74HCT32, 74LS32, dan CD4071 semuanya memberi jawaban yang sama.

## step:add-chip

Dua **tombol tekan** beserta resistor 10 kΩ-nya sudah siap. Tambahkan chip **gerbang OR** melintasi celah tengah, di dekat tombol. Chip OR apa pun boleh: 74HCT32, 74LS32, atau CD4071.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan** dan tahan hanya tombol pertama. LED menyala.

## hint:needs-gate

Seret chip gerbang dari laci **Komponen** ke celah tengah papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa apakah chip mendapat daya, apakah letaknya di tempat yang ditunjukkan petunjuk bayangan, dan apakah LED menghadap arah yang benar.

## deeper:truth-table

OR tinggi jika salah satu masukan tinggi:

- A rendah, B rendah: rendah
- A tinggi, B rendah: tinggi
- A rendah, B tinggi: tinggi
- A tinggi, B tinggi: tinggi
