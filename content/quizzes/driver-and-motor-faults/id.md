## title

Driver dan motor yang bermasalah

## summary

Setiap Rangkaian seharusnya bekerja, tetapi ada satu hal yang salah. Temukan.

## question:kicker-flyback

Sebuah transistor seharusnya menembakkan solenoid 5 V ini saat menyala, tetapi Rangkaian korslet. Apa yang salah?

## hint:kicker-flyback

Lihat dioda di sepanjang solenoid. Ke arah mana garisnya seharusnya menghadap?

## explain:kicker-flyback

Diodanya terbalik. Garisnya harus menghadap +, supaya hanya menghantar saat koil menendang balik. Kalau dibalik, ia menyambungkan + ke transistor dan menghubungsingkatkan catu daya.

## question:sn754410-enable

SN754410 ini seharusnya memutar motor, tetapi motor diam. Sakelar menyala. Apa yang salah?

## hint:sn754410-enable

Sebuah jembatan butuh pin enable-nya ditahan tinggi sebelum menggerakkan motor.

## explain:sn754410-enable

Pin 1, pin enable, tidak tersambung ke +. Dengan enable rendah, keluaran chip tetap mati, apa pun kata masukannya.

## question:tb6612-standby

TB6612FNG ini seharusnya memutar motor, tetapi motor diam. Apa yang salah?

## hint:tb6612-standby

TB6612FNG punya pin yang menyalakan atau mematikan seluruh chip.

## explain:tb6612-standby

STBY, pin standby, tidak tersambung ke +. Chip tetap tertidur sampai STBY menjadi tinggi, jadi motor tidak mendapat apa-apa.

## question:l298n-ground

Modul L298N ini seharusnya memutar motor, tetapi tidak terjadi apa-apa. Apa yang salah?

## hint:l298n-ground

Modul driver butuh jalan kembali ke sisi − catu daya.

## explain:l298n-ground

Pin GND modul tidak tersambung ke rel −. Tanpa ground, tidak ada arus yang bisa mengalir lewat modul, jadi motor tidak berputar.

## question:uln2803-ground

ULN2803 seharusnya menyalakan LED dan menarik solenoid, tetapi keduanya tetap mati. Apa yang salah?

## hint:uln2803-ground

Chip menarik keluarannya ke bawah. Ke mana arus itu pergi?

## explain:uln2803-ground

Pin 9, ground chip, tidak tersambung ke −. Setiap sakelar keluaran berakhir di pin itu, jadi tidak ada yang bisa menyerap arus.

## question:uln2003-led-backwards

Array ULN2003 seharusnya menyalakan LED merah ini, tetapi LED tetap gelap. Apa yang salah?

## hint:uln2003-led-backwards

Lihat kaki LED. Ke arah mana arus mengalir lewatnya?

## explain:uln2003-led-backwards

LED-nya terbalik. Kaki panjangnya (anode) harus menghadap sisi + dan kaki pendeknya ke keluaran chip.
