## title

Dua lampu kedip pada 556

## summary

Sebuah 556 memuat dua timer 555. Dua chip bisa melakukan tugas ini, dan setiap bagian mengedipkan LED-nya sendiri.

## complete

Kedua bagian berkedip. Keduanya berbagi daya, tetapi masing-masing punya resistor dan kapasitor sendiri, sehingga masing-masing menjaga waktunya sendiri. 556 atau ICM7556 bisa melakukan tugas ini.

## step:add-chip

Dua set resistor sudah siap, satu untuk setiap timer. Tambahkan **timer ganda**. **556** adalah awal yang bagus. **ICM7556** juga bisa. Pin 14 ke kabel merah dan pin 7 ke kabel hitam. Pin 4 dan 10 juga ke kabel merah. Timer satu memakai pin 1, 2, 5 dan 6. Timer dua memakai pin 8, 9, 12 dan 13.

## step:add-capacitors

Tambahkan dua **kapasitor**, satu di ujung setiap resistor panjang, ke kabel hitam. Setiap kaki + dekat resistornya. Pilih masing-masing dan atur **Kapasitansi**-nya ke 22 µF. Tambahkan juga kedua **LED**, dari setiap resistor 470 Ω ke kabel hitam. Tekan **Jalankan** dan lihat keduanya berkedip.

## hint:needs-chip

Seret timer ganda dari laci **Komponen**. 556 adalah pilihan yang baik.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin 14 harus berbagi kolom dengan kabel merah.

## hint:no-ground

Pin 7 harus berbagi kolom dengan kabel hitam.

## hint:first-timer-wrong

Pin 1, pin pelepasan timer pertama, harus berbagi kolom dengan resistor 1 kΩ.

## hint:needs-two-capacitors

Tambahkan dua kapasitor, satu untuk setiap timer.

## hint:needs-two-leds

Tambahkan dua LED, satu untuk setiap timer.

## hint:first-cap-plus

Kaki + kapasitor harus bergabung dengan ujung resistor 22 kΩ, pada pin ambang timer pertama (pin 2).

## hint:second-cap-plus

Kaki + kapasitor harus bergabung dengan ujung resistor 47 kΩ, pada pin ambang timer kedua (pin 12).

## hint:keep-running

Biarkan berjalan beberapa detik agar kamu bisa melihat LED berkedip.

## hint:never-on

LED belum menyala. Periksa apakah kaki panjangnya dekat resistor.

## hint:never-off

LED tetap menyala. Periksa apakah kapasitor diatur ke 22 µF.

## deeper:two-halves

556 adalah dua timer 555 dalam satu chip, dengan daya bersama. Yang pertama punya resistor 22 kΩ, jadi berkedip sekitar dua kali lebih cepat daripada yang kedua, yang punya resistor 47 kΩ. ICM7556 adalah versi CMOS berdaya rendah, dengan kaki yang sama.
