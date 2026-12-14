## title

Pilih gerbang NAND

## summary

Chip NAND apa saja menjaga LED tetap menyala, sampai kamu menahan kedua tombol.

## complete

NAND berarti “bukan AND”. Ini kebalikan AND: LED menyala kecuali kedua tombol ditahan. 74HCT00, 74LS00, dan CD4011 semuanya bekerja dengan cara yang sama.

## step:add-chip

Dua **tombol tekan** dan resistor 10 kΩ-nya sudah siap. Tambahkan chip **gerbang NAND** melintasi celah tengah, di dekat tombol. Chip NAND apa saja boleh: 74HCT00, 74LS00, atau CD4011.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan**. Tanpa menahan tombol apa pun, LED menyala. Tahan kedua tombol dan LED padam.

## hint:needs-gate

Seret chip gerbang dari laci **Komponen** ke celah tengah papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa apakah chip mendapat daya, apakah letaknya di tempat yang ditunjukkan petunjuk transparan, dan apakah arah LED sudah benar.

## deeper:universal

Gerbang NAND bisa membangun setiap gerbang lain. Sambungkan kedua masukan satu gerbang dan kamu punya gerbang NOT. Letakkan NOT setelah NAND dan kamu punya AND. Itu sebabnya pembuat chip menyukainya.
