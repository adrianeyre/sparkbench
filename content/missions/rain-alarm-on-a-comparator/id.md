## title

Alarm hujan dengan komparator

## summary

Sebuah komparator mengawasi sensor hujan dan menyalakan LED saat sensor basah. Dua chip bisa melakukan tugas ini.

## complete

Alarm hujanmu bekerja. Komparator hanya bertanya masukan mana yang lebih tinggi. Saat sensor yang basah mengangkat masukan − di atas referensi 4,5 V, keluaran tertarik rendah dan LED menyala. LM393 atau LM2903 bisa melakukan tugas ini.

## step:add-comparator

Referensi 4,5 V dan sensor hujan sudah siap. Tambahkan **komparator ganda**. **LM393** adalah awal yang bagus. **LM2903** juga bisa. Pin catunya (**vcc**) ke kabel merah dan pin **gnd**-nya ke kabel hitam. Masukan + ke dekat referensi. Masukan − ke dekat sensor hujan.

## step:add-led

Tambahkan **LED** dari resistor 1 kΩ ke keluaran komparator. Kaki panjangnya menghadap resistor. Tekan **Jalankan**. Masih kering, jadi LED mati. Pilih sensor hujan dan geser **Kelembapan** naik ke 80.

## hint:needs-comparator

Seret komparator ganda dari laci **Komponen**. LM393 adalah pilihan yang baik.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin **vcc** komparator harus berbagi kolom dengan kabel merah. Pin **gnd**-nya ke kabel hitam.

## hint:minus-not-on-sensor

Masukan − komparator harus berbagi kolom dengan kaki bawah sensor hujan, tempat resistor 10 kΩ berada.

## hint:reference-wrong

Masukan + seharusnya berada di sekitar 4,5 V. Periksa apakah masukan itu berbagi kolom dengan dua resistor 10 kΩ yang membuat referensi.

## hint:led-not-to-output

Resistor dan LED harus membentuk rantai dari kabel merah ke keluaran komparator, dengan kaki pendek LED di keluaran.

## hint:led-current

LED belum melakukan apa yang seharusnya.

## hint:still-dry

LED gelap. Basahi sensor: pilih sensor dan naikkan **Kelembapan** selagi Rangkaian berjalan.

## deeper:open-collector

Komparator ini punya keluaran open-collector. Keluaran hanya bisa menarik ke bawah. Saat − lebih tinggi daripada +, keluaran dihubungkan ke 0 V dan LED menyala. Jika tidak, keluaran melepas dan LED tak punya jalur. Saat kering, sensor sekitar 40 kΩ dan − berada dekat 1,8 V. Pada kelembapan 80 % sensor turun menjadi sekitar 4 kΩ dan − naik menjadi sekitar 6,4 V.
