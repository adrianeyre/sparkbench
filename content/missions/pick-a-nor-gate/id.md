## title

Pilih gerbang NOR

## summary

Chip NOR apa pun menjaga LED tetap menyala, sampai kamu menahan salah satu tombol.

## complete

NOR berarti "bukan OR". LED hanya menyala saat tidak ada tombol yang ditahan. 74HCT02 dan CD4001 sama-sama melakukannya, walau pin-pinnya di tempat yang berbeda.

## step:add-chip

Dua **tombol tekan** beserta resistor 10 kΩ-nya sudah siap. Tambahkan chip **gerbang NOR** melintasi celah tengah, di dekat tombol. Chip NOR apa pun boleh: 74HCT02 atau CD4001.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan**. Tanpa tombol yang ditahan, LED menyala. Tahan salah satu tombol dan ia padam.

## hint:needs-gate

Seret chip gerbang dari laci **Komponen** ke celah tengah papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa apakah chip mendapat daya, apakah letaknya di tempat yang ditunjukkan petunjuk bayangan, dan apakah LED menghadap arah yang benar.

## deeper:pins

74HCT02 memiliki keluaran lebih dulu, di Pin 1. CD4001 memiliki masukan lebih dulu, di Pin 1 dan 2. Selalu baca lembar data untuk chip yang kamu pegang. Jangan mengira semua gerbang punya tata letak yang sama.
