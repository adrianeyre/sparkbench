## title

Pengukur empat batang dengan komparator

## summary

Komparator quad menyalakan lebih banyak LED saat sebuah tombol dinaikkan. Dua chip bisa melakukan tugas ini.

## complete

Pengukurmu berfungsi. Setiap komparator mengajukan satu pertanyaan: apakah tombol berada di atas anak tangga saya? Kalau ya, keluarannya menarik ke bawah dan LED-nya menyala. LM339 atau LM2901 bisa melakukan tugas ini.

## step:add-comparator

Sebuah tombol dan tangga lima resistor 10 kΩ sudah siap. Tambahkan **komparator quad**. **LM339** adalah awal yang bagus. **LM2901** juga bisa. Pin 3 ke kabel merah dan pin 12 ke kabel hitam. Keempat masukan − (pin 4, 6, 8, dan 10) semuanya ke dekat kaki tengah tombol. Keempat masukan + ke keempat anak tangga.

## step:add-leds

Tambahkan empat **LED**, masing-masing dari satu resistor 1 kΩ ke keluaran komparatornya. Setiap kaki panjang menghadap resistornya. Tekan **Jalankan**. Tombol ada di 4,5 V, jadi dua LED pertama menyala. Pilih tombol dan geser **Posisi tombol** ke atas untuk menyalakan lebih banyak.

## hint:needs-comparator

Seret komparator quad dari laci **Komponen**. LM339 adalah pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin 3 harus satu kolom dengan kabel merah. Pin 12 harus satu kolom dengan kabel hitam.

## hint:input-not-on-knob

Pin 4, masukan − komparator pertama, harus satu kolom dengan kaki tengah tombol.

## hint:step-wrong

Pin 5 harus berada di anak tangga pertama, sekitar 1,8 V. Periksa apakah chip berada di kolom yang benar.

## hint:needs-four-leds

Tambahkan empat LED, satu untuk setiap keluaran komparator.

## hint:first-not-low

Keluaran pertama seharusnya menarik ke bawah. Periksa apakah kaki pendek LED ada di keluaran, dan tombol ada di 4,5 V.

## hint:second-not-low

Keluaran kedua seharusnya menarik ke bawah. Periksa apakah kaki pendek LED ada di keluaran, dan tombol ada di 4,5 V.

## hint:third-not-off

Keluaran ketiga seharusnya mati, karena anak tangganya ada di 5,4 V, di atas tombol. Periksa apakah **Posisi tombol** ada di tengah.

## deeper:pull-low

Keluaran komparator hanya menarik ke bawah. LED-nya tergantung dari kabel merah ke keluaran, jadi LED menyala saat keluaran menarik ke bawah. Itu terjadi saat tombol (−) berada di atas anak tangga (+). Tangga memberi anak tangga di 1,8, 3,6, 5,4, dan 7,2 V. Pada 4,5 V, dua anak tangga terlewati.
