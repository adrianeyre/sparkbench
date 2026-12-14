## title

Huruf di layar segmen

## summary

Tujuh segmen hanya bisa menggambar beberapa huruf. Layar 14 segmen bisa mengeja kata sungguhan. Buat ia mengucapkan COOL.

## complete

Layar mengeja COOL. Empat belas segmen per karakter cukup untuk seluruh alfabet, dan chip kecil di belakangnya, HT16K33, menerima huruf lewat I2C.

## step:add-display

Papan punya Program **C** yang menulis empat huruf. Pilih papan untuk membacanya.

Tambahkan **tampilan 14 segmen**. Sambungkan **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4**, dan **SCL** ke **A5**.

## step:run-it

Tekan **Jalankan**. Layar mengeja **COOL**. Ubah satu huruf di Program, lalu jalankan lagi.

## tip:run-it

Tekan **Jalankan** dan baca layarnya.

## hint:needs-display

Seret **tampilan 14 segmen** dari laci **Komponen**.

## hint:display-not-wired

Layar butuh empat kabel: **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4**, dan **SCL** ke **A5**.

## hint:display-dark

Layar gelap. Periksa apakah **SDA** dan **SCL** tertukar. Program mencarinya di alamat 0x70, jadi jangan ubah Pengaturan **Alamat**-nya.

## deeper:address

Di I2C setiap komponen punya alamat, seperti nomor rumah. Layar ini mulai di 0x70, dan pad solder-nya bisa menggesernya sampai 0x77. Program harus menanyakan nomor yang benar, kalau tidak tidak ada yang menjawab.
