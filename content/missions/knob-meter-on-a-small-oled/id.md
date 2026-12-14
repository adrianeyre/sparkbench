## title

Pengukur tombol di OLED kecil

## summary

Sebuah tombol mengatur angka dari 0 sampai 1023. Tampilkan di OLED ramping yang tingginya hanya 32 titik, dengan batang yang terisi sesuai angkanya.

## complete

Layar kecil itu mengikuti tombol. OLED apa pun dengan pengkabelan ini akan bekerja: semuanya berbagi empat kabel, daya, ground, SCL, dan SDA, dan Program yang memilih ukuran layar.

## step:add-oled

Papan punya Program **C**, dan sebuah tombol sudah tersambung ke **A0**. Pilih papan untuk membaca Program.

Tambahkan **layar OLED 128×32**. OLED kecil mana pun dari laci **Komponen** bisa, tapi pakai yang ini. Sambungkan **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4**, dan **SCL** ke **A5**.

## step:turn-it

Tekan **Jalankan**. Angka dan batang mengikuti tombol. Putar tombol sampai penuh: batang memenuhi layar.

## tip:turn-it

Tekan **Jalankan**, lalu putar tombol ke atas.

## hint:needs-oled

Seret **layar OLED 128×32** dari laci **Komponen**.

## hint:oled-not-wired

OLED butuh empat kabel: **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4**, dan **SCL** ke **A5**.

## hint:oled-blank

Layar belum menampilkan apa-apa. Periksa apakah **SDA** dan **SCL** tertukar, lalu tekan **Jalankan**.

## deeper:sizes

OLED 128×32 punya 128 titik ke samping dan 32 ke bawah: setengah tinggi OLED 128×64 yang umum. Ia memakai chip yang sama dan empat kabel yang sama. Hanya Program yang berubah: tertulis 32, bukan 64.
