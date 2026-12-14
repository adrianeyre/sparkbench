## title

Pengukur op-amp empat langkah

## summary

Op-amp quad membandingkan sebuah tombol dengan empat anak tangga tangga resistor, dan menyalakan lebih banyak LED saat tombol naik.

## complete

Pengukurmu bekerja. Setiap op-amp mengajukan satu pertanyaan: apakah tombol di atas anak tangga saya? Tombol berada pada 4,5 V, di atas dua anak tangga pertama, jadi dua LED menyala. Putar tombol naik dan lebih banyak LED bergabung. LM324 atau TL074 bisa melakukan tugas ini.

## step:add-op-amp

Sebuah tombol dan tangga yang terdiri dari lima resistor 10 kΩ sudah siap. Tambahkan **op-amp quad**. **LM324** adalah awal yang bagus. **TL074** juga bisa. Pin 4 ke kabel merah dan pin 11 ke kabel hitam. Keempat masukan + (pin 3, 5, 10 dan 12) semuanya dekat kaki tengah tombol. Keempat masukan − ke empat anak tangga.

## step:add-leds

Tambahkan empat **LED**, masing-masing dari satu resistor 1 kΩ ke kabel hitam. Setiap kaki panjang menghadap resistornya. Tekan **Jalankan**. Tombol berada pada 4,5 V, jadi dua LED pertama menyala. Pilih tombol dan geser **Posisi tombol** ke atas untuk menyalakan lebih banyak.

## hint:needs-op-amp

Seret op-amp quad dari laci **Komponen**. LM324 adalah pilihan yang baik.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin 4 harus berbagi kolom dengan kabel merah. Pin 11 harus berbagi kolom dengan kabel hitam.

## hint:input-not-on-knob

Pin 3, masukan + op-amp pertama, harus berbagi kolom dengan kaki tengah tombol.

## hint:step-wrong

Pin 2 harus berada di anak tangga pertama, sekitar 1,8 V. Periksa apakah op-amp berada di kolom yang benar.

## hint:needs-four-leds

Tambahkan empat LED, satu untuk setiap keluaran op-amp.

## hint:first-step-low

Keluaran pertama seharusnya tinggi. Periksa apakah tombol berada pada 4,5 V, di atas anak tangga pertama.

## hint:second-step-low

Keluaran kedua seharusnya tinggi. Periksa apakah tombol berada pada 4,5 V, di atas anak tangga kedua.

## hint:third-step-high

Keluaran ketiga seharusnya rendah. Anak tangganya pada 5,4 V, di atas tombol. Periksa apakah **Posisi tombol** berada di tengah.

## deeper:four-in-one

Op-amp quad adalah empat op-amp dalam satu chip, yang berbagi dua kaki catu yang sama. Di sini tidak satu pun punya umpan balik, jadi masing-masing adalah komparator. Keluarannya menjadi tinggi saat tombol berada di atas anak tangganya. Tangga itu membagi 9 V menjadi anak tangga 1,8 V, sehingga anak tangganya berada di 1,8, 3,6, 5,4 dan 7,2 V.
