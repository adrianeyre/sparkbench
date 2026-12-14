## title

Tampilan anoda bersama

## summary

Tampilan anoda bersama berbagi kaki +-nya. Sambungkan sebuah segmen ke − lewat resistor dan ia menyala.

## complete

Tampilan menunjukkan angka 7. Pada tampilan anoda bersama, kaki bersama ke + dan sebuah segmen menyala saat arus meninggalkannya menuju −. Tampilan hijau bekerja dengan cara yang sama, tetapi bersinar hijau.

## step:add-display

Tambahkan **tampilan tujuh segmen** melintasi tengah papan. Kaki bersamanya (**com**) ke kabel merah, **+**. Tampilan anoda bersama **hijau** juga bisa. Belum ada yang menyala.

## step:draw-a-one

Tambahkan dua **resistor** dari segmen **b** dan segmen **c** ke −, kabel hitam. Tekan **Jalankan**. Dua segmen sebelah kanan menyala dan menampilkan angka 1.

## step:draw-a-seven

Tambahkan satu **resistor** lagi dari segmen **a**, di bagian atas, ke −. Tekan **Jalankan**. Sekarang terbaca 7.

## hint:needs-display

Seret tampilan tujuh segmen dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:common-not-to-plus

Pada tampilan anoda bersama, kaki bersama harus ke kabel merah, +. Arahkan kursor ke kaki-kaki untuk melihat namanya.

## hint:needs-resistors

Kamu butuh dua resistor. Seret dari laci **Komponen**.

## hint:b-not-to-minus

Setiap resistor harus menyambungkan kaki segmen ke kabel hitam, −.

## hint:b-not-joined

Sebuah resistor harus satu kolom dengan kaki segmen b.

## hint:c-not-joined

Sebuah resistor harus satu kolom dengan kaki segmen c.

## hint:segment-current

Segmen belum mendapat arus yang aman.

## hint:dark

Tidak ada arus mengalir. Apakah kaki bersama di +, dan apakah setiap resistor mencapai −?

## hint:needs-third

Kamu butuh tiga resistor semuanya. Tambahkan satu untuk segmen a.

## hint:a-not-joined

Sebuah resistor harus satu kolom dengan kaki segmen a.

## hint:a-current

Segmen paling atas belum mendapat arus yang aman.

## hint:a-dark

Segmen a gelap. Periksa bahwa resistornya mencapai −.

## deeper:common-anode

Tampilan anoda bersama memiliki tujuh anoda LED yang disatukan ke satu kaki. Sambungkan kaki itu ke + dan tarik kaki milik sebuah segmen ke − lewat resistor untuk menyalakannya. Ini kebalikan dari tampilan katoda bersama, di mana kaki bersama ke − dan setiap segmen diberi daya dari +. Mikrokontroler sering menggerakkan tampilan anoda bersama dengan menarik pin ke low.
