## title

Pilih sensor gaya

## summary

Hambatan sensor gaya turun saat kamu menekannya. Buat pembagi yang menunjukkan seberapa keras ia ditekan.

## complete

Pengukur tekananmu bekerja. Saat tidak disentuh, sensor bernilai beberapa ratus kiloohm dan tegangan tengah mendekati 0 V. Saat ditekan dengan 20 N, nilainya turun ke sekitar 500 Ω, jadi ia hampir tidak mengambil tegangan dan bagian tengah melonjak hingga hampir 5 V. Bantalan kecil dan bantalan besar bekerja dengan cara ini.

## step:add-pad

Tambahkan **sensor gaya** di atas resistor 10 kΩ. **Sensor gaya (FSR)** atau **Sensor gaya besar** sama-sama bisa. Satu kaki ke kabel merah dan yang lain ke resistor. Tekan **Jalankan**. Tidak ada yang menekannya, jadi bagian tengah tetap di bawah 0,5 V.

## step:press-it

Pilih sensor gaya dan naikkan **Gaya** ke 20 N, seolah-olah kamu berdiri di atasnya. Tegangan tengah melonjak di atas 4 V.

## tip:press-it

Pilih sensor gaya, lalu geser **Gaya** ke atas saat rangkaian berjalan.

## hint:needs-pad

Seret **sensor gaya** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:pad-not-to-plus

Satu kaki sensor gaya harus satu kolom dengan kabel merah.

## hint:pad-not-at-mid

Kaki yang lain harus satu kolom dengan resistor 10 kΩ.

## hint:rest-voltage

Tegangan tengah terlalu tinggi padahal tidak ada yang menekan bantalan. Periksa kedua kaki sensor gaya.

## hint:pressed-voltage

Tegangan tengah belum cukup tinggi.

## hint:not-pressed

Tegangan tengah masih rendah. Pilih sensor gaya dan naikkan **Gaya** ke 20 N.

## deeper:not-a-scale

Sensor gaya memberitahumu seberapa keras, tetapi bukan berapa banyak, dalam gram. Hambatannya berubah mengikuti kurva, bukan garis lurus, dan ia bergeser seiring waktu. Ia bagus untuk “apakah ada orang?” dan “lebih keras atau lebih lembut?”. Untuk menimbang, pakai sel beban.
