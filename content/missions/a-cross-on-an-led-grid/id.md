## title

Tanda silang di kisi LED

## summary

Kisi 8×8 punya 64 LED yang bisa dialamati. Gambar diagonal merah dan diagonal biru yang membentuk tanda silang.

## complete

Tanda silangnya sudah tergambar. Ke-64 LED berada dalam satu rantai panjang yang berkelok bolak-balik, jadi setiap baris kedua berjalan mundur. Sebuah fungsi kecil di Program mengubah x dan y menjadi tempat LED dalam rantai.

## step:add-grid

Catu daya USB memberi 5 V ke rel merah. Papan punya Program **C** yang menggambar dua diagonal. Pilih papan untuk membacanya.

Tambahkan **Matriks LED RGB 8×8**, dengan **resistor 330 Ω** dari **D6** ke **DIN**-nya. Tambahkan **kapasitor 1000 µF** di antara kedua rel. Sambungkan **VCC** kisi ke **+** dan **GND** ke **−**.

## step:run-it

Tekan **Jalankan**. Diagonal merah dan diagonal biru bersilangan di tengah. Enam belas LED menyala.

## tip:run-it

Tekan **Jalankan** dan perhatikan kisinya.

## hint:needs-grid

Seret **Matriks LED RGB 8×8** dari laci **Komponen**.

## hint:grid-not-powered

Kisi butuh **VCC** di rel **+** merah dan **GND** di rel **−** biru.

## hint:needs-capacitor

Tambahkan **kapasitor 1000 µF** di antara kedua rel: **+** ke **+**, **−** ke **−**.

## hint:grid-dark

Kisinya gelap. Periksa apakah **resistor 330 Ω** berjalan dari **D6** ke **DIN**, bukan ke **DOUT**. Lalu tekan **Jalankan**.

## deeper:snake

Memasang rantai seperti ular menghemat kabel panjang: ujung satu baris berada tepat di samping awal baris berikutnya. Harganya ada di Program. Pada baris ganjil, nomor LED berjalan dari kanan ke kiri, jadi fungsi menghitung mundur dari ujung baris.
