## title

Kerusakan chip komparator

## summary

Setiap komparator seharusnya menarik keluarannya rendah dan menyalakan LED. Temukan apa yang menghalanginya.

## question:lm2903-unpowered

LED tetap gelap. Kabel mana yang berada di tempat yang salah?

## hint:lm2903-unpowered

Chip butuh daya pada pin suplainya. Ikuti sampai ke rel +.

## explain:lm2903-unpowered

Kabel ke pin suplai LM2903 bergeser satu kolom. Tanpa daya, ia tidak bisa menarik keluarannya rendah.

## question:lm2903-led-backwards

LM2903 menarik rendah, tetapi LED tetap gelap. Apa yang salah?

## hint:lm2903-led-backwards

Ke arah mana LED seharusnya menghadap, di antara + dan keluaran?

## explain:lm2903-led-backwards

LED terbalik, jadi ia menghalangi arus ke dalam keluaran.

## question:lm2901-reference

LED tetap gelap. Resistor mana yang nilainya salah?

## hint:lm2901-reference

Masukan + harus berada di bawah masukan −. Resistor mana yang menentukan masukan +?

## explain:lm2901-reference

Resistor bawah pada masukan + adalah 47 kΩ, bukan 4,7 kΩ. Itu mengangkat masukan + di atas masukan −, jadi keluaran LM2901 tetap mati.

## question:lm2901-unpowered

LED tetap gelap. Kabel mana yang berada di tempat yang salah?

## hint:lm2901-unpowered

Pin 3 chip adalah suplainya.

## explain:lm2901-unpowered

Kabel ke pin 3 bergeser satu kolom, jadi LM2901 tidak punya daya.
