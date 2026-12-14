## title

Kerusakan chip timer

## summary

Setiap chip timer seharusnya mengedipkan LED. Temukan kesalahan pada setiap rangkaian.

## question:icm7555-reset

LED tidak pernah berkedip. Kabel mana yang menuju rel yang salah?

## hint:icm7555-reset

Pin 4 (reset) harus ditahan tinggi agar timer berjalan.

## explain:icm7555-reset

Kabel dari pin 4 menuju rel −. Reset rendah menghentikan ICM7555, dan keluarannya tetap rendah.

## question:tlc555-no-power

LED tidak pernah berkedip. Kabel mana yang berada di tempat yang salah?

## hint:tlc555-no-power

Pin 8 adalah suplai chip. Ikuti kabelnya.

## explain:tlc555-no-power

Kabel ke pin 8 bergeser satu kolom, jadi TLC555 tidak punya daya.

## question:lmc555-led-backwards

LMC555 berjalan, tetapi LED tidak pernah menyala. Apa yang salah?

## hint:lmc555-led-backwards

Periksa ke arah mana LED menghadap.

## explain:lmc555-led-backwards

LED terbalik, jadi ia menghalangi arus dari keluaran.

## question:icm7556-second-reset

LED hijau berkedip, tetapi yang merah tidak pernah. Kabel mana yang menuju rel yang salah?

## hint:icm7556-second-reset

Setiap timer punya pin reset sendiri: 4 dan 10.

## explain:icm7556-second-reset

Pin 10 tersambung ke −, jadi timer kedua ICM7556 ditahan dalam reset. Timer pertama tetap berjalan.

## question:icm7556-no-power

Kedua LED tidak berkedip. Kabel mana yang berada di tempat yang salah?

## hint:icm7556-no-power

Pin 14 adalah suplai chip.

## explain:icm7556-no-power

Kabel ke pin 14 bergeser satu kolom, jadi kedua timer tidak punya daya.
