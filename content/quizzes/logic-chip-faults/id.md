## title

Kerusakan chip logika

## summary

Pencacah, flip-flop, buffer, dan optokopler masing-masing punya satu kesalahan. Temukan.

## question:counter-clear-high

Clock berkedip, tetapi LED pencacah tidak pernah berubah. Kabel mana yang salah?

## hint:counter-clear-high

Masukan clear pencacah harus tetap rendah agar bisa menghitung.

## explain:counter-clear-high

Kabel tambahan menahan masukan clear pencacah tetap tinggi. Pencacah yang ditahan dalam clear tidak bisa menghitung: keluarannya tetap rendah.

## question:counter-unpowered

Clock berkedip, tetapi LED pencacah tetap gelap. Kabel mana yang salah?

## hint:counter-unpowered

Pin 14 adalah catu + chip.

## explain:counter-unpowered

Kabel ke pin 14 bergeser satu kolom, jadi pencacah tidak mendapat daya.

## question:flip-flop-no-feedback

Flip-flop seharusnya mengedipkan LED-nya pada setengah kecepatan clock. LED tetap gelap. Kabel mana yang jadi masalah?

## hint:flip-flop-no-feedback

Keluaran Q̄ dikembalikan ke masukan D.

## explain:flip-flop-no-feedback

Kabel dari D (pin 2) keluar dari barisnya. Tanpa apa pun di D, flip-flop tidak berganti.

## question:flip-flop-ground-wrong

Clock kuning berkedip, tetapi LED flip-flop tetap gelap. Kabel mana yang salah?

## hint:flip-flop-ground-wrong

Pin 7 adalah catu − chip.

## explain:flip-flop-ground-wrong

Kabel dari pin 7 menuju rel +. Kedua pin catu berada di +, jadi flip-flop tidak mendapat daya.

## question:schmitt-nand-disabled

Pengedip NAND Schmitt ini seharusnya mengedipkan LED-nya. LED tetap gelap. Bagian mana yang diatur salah?

## hint:schmitt-nand-disabled

Saklar mengaktifkan gerbang.

## explain:schmitt-nand-disabled

Saklar pengaktif mati. Dengan satu masukan rendah, keluaran NAND tetap tinggi, jadi clock tidak berjalan.

## question:buffer-unpowered

Sensor membaca terang, tetapi LED buffer tetap gelap. Kabel mana yang salah?

## hint:buffer-unpowered

Pin 1 adalah catu + chip ini.

## explain:buffer-unpowered

Kabel ke pin 1 bergeser satu kolom, jadi buffer tidak mendapat daya.

## question:buffer-led-backwards

Keluaran buffer 74HC4050 tinggi, tetapi LED-nya tetap gelap. Apa yang salah?

## hint:buffer-led-backwards

Periksa ke arah mana LED menghadap.

## explain:buffer-led-backwards

LED terbalik arahnya, jadi tidak ada arus yang lewat.

## question:opto-input-open

Saklar menyala, tetapi LED optokopler tetap gelap. Kabel mana yang jadi masalah?

## hint:opto-input-open

LED di dalam chip butuh jalan kembali ke −.

## explain:opto-input-open

Kabel dari katoda chip (pin 2) ke − keluar dari barisnya. LED di dalam tidak punya jalur kembali, jadi tidak pernah menyala dan tidak ada yang menyeberangi celah.

## question:opto-weak-input

Saklar menyala, tetapi LED keluaran 4N35 ini hampir gelap. Bagian mana yang nilainya salah?

## hint:opto-weak-input

Baca nilai resistor masukan.

## explain:opto-weak-input

Resistor masukan 1 MΩ, jadi hanya beberapa µA yang mengalir di LED dalam chip. Hampir tidak ada cahaya yang menyeberangi celah.
