## title

Mengirim sinyal

## summary

Satu papan mengirim pesan dalam kilatan cahaya inframerah, dan papan lain membacanya.

## overview

Remot TV tidak punya kabel ke TV. Remot mengirim pesannya sebagai kilatan **cahaya inframerah**. Kamu tidak bisa melihatnya, tetapi TV bisa.

Kilatan itu tidak acak. Kilatan membentuk pola jeda pendek dan panjang. Itu adalah sebuah kode. Pengirim membuat kodenya, dan penerima membacanya kembali. Keduanya harus sepakat soal kodenya. Remot sering memakai kode bernama **NEC**.

Penerima adalah komponen kecil dengan sensor dan chip dalam satu. Ia mengabaikan cahaya yang stabil dan mendengarkan polanya. Ia mengirim hasil yang bersih ke sebuah pin pada papan.

## components

- **Baterai**: 9 V, untuk kedua papan.
- **Papan pengirim**: sebuah mikrokontroler dengan Program. Ia mengirim tombol 1, 2 dan 3, satu per detik.
- **Resistor**: 220 Ω, untuk menjaga LED inframerah tetap aman.
- **LED inframerah**: mengirim kilatan.
- **Penerima IR**: membaca kilatan.
- **Papan penerima**: mikrokontroler kedua. Programnya membaca setiap pesan dan membalik LED.
- **LED dan resistor**: kuning, dengan 330 Ω.

## circuit

Tekan **Jalankan** dan buka **Monitor Serial** untuk papan penerima. Sekali per detik ia menampilkan tombol baru: 12, 24 dan 94.

Setiap kali, LED kuning berganti keadaan. Tidak ada Kabel yang menghubungkan sinyal kedua papan. Pesannya melintasi celah sebagai cahaya.

Pilih setiap papan untuk membaca Programnya. Pasang LED inframerah terbalik dan tidak ada yang sampai.

## maths

LED inframerah punya sekitar 1,2 V di kedua ujungnya. Resistor mengambil sisanya dari pin 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Kode dikirim dengan sekitar 38 000 kilatan per detik. Itu disebut **pembawa**. Penerima hanya mendengarkan laju itu. Jadi lampu atau matahari tidak bisa menipunya.

Pesan NEC punya 32 bit. Setiap bit memakan waktu sekitar 1,1 sampai 2,2 ms. Jadi satu pesan berlangsung sekitar {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Cahaya hanyalah satu cara mengirim sinyal. Dua papan juga bisa berbicara lewat kabel. Ini disebut **serial**, dengan satu kabel untuk setiap arah. Radio melakukannya tanpa kabel dan tanpa garis pandang. Semuanya melakukan tugas yang sama. Pengirim mengubah pesan menjadi pola, dan penerima mengubah pola itu kembali menjadi pesan.
