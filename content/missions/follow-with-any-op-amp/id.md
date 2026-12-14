## title

Mengikuti dengan op-amp apa saja

## summary

Banyak op-amp tunggal melakukan pekerjaan yang sama. Pakai salah satunya untuk menyalin tegangan sebuah tombol putar dan menyalakan LED.

## complete

Pengikutmu bekerja. Op-amp menyalin tegangan tombol putar ke keluarannya, dan LED mengambil arusnya dari op-amp, bukan dari tombol putar. 741, TL071, OP07, atau CA3140 semuanya bisa melakukan pekerjaan ini.

## step:add-op-amp

Tambahkan satu **op-amp**. **741** klasik adalah awal yang bagus. **TL071**, **OP07**, atau **CA3140** juga bisa. Input + dipasang di dekat kaki tengah tombol putar. Lalu tambahkan **Kabel** dari keluarannya ke input −. Itulah **umpan balik**. Tekan **Jalankan**. Keluarannya menyalin tombol: sekitar 4,5 V.

## step:add-led

Tambahkan **LED** dari resistor 330 Ω ke kabel hitam. Kaki panjangnya menghadap resistor. Pilih tombol putar dan atur **Posisi tombol** ke 0,7. Tekan **Jalankan**. Keluarannya masih menyalin tombol, dan LED menyala.

## hint:needs-op-amp

Seret op-amp tunggal dari laci **Komponen**. 741 adalah pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin suplai + op-amp harus satu kolom dengan kabel merah. Pin suplai − nya ke kabel hitam.

## hint:input-not-on-knob

Input + op-amp harus satu kolom dengan kaki tengah tombol putar, yaitu wiper.

## hint:no-feedback

Sambungkan keluaran op-amp ke input − nya dengan Kabel.

## hint:output-wrong

Keluarannya tidak menyalin tombol. Periksa Kabel umpan balik, dan pastikan **Posisi tombol** ada di tengah.

## hint:led-not-on-output

Resistor dan LED harus membentuk rantai dari keluaran op-amp ke kabel hitam. Kaki panjang LED menghadap resistor.

## hint:output-sags

Keluarannya bukan sekitar 6,3 V. Atur **Posisi tombol** ke 0,7, dan periksa LED tidak tersambung langsung ke tombol.

## hint:led-current

LED belum melakukan apa yang seharusnya.

## hint:led-dim

LED redup. Putar tombol ke 0,7 dan tekan **Jalankan**.

## deeper:single-chips

Chip-chip ini semuanya punya satu op-amp di dalam dan kaki yang sama. Bedanya ada di dalam. 741 adalah klasik lama. TL071 dan CA3140 punya hambatan input sangat tinggi, jadi hampir tidak membebani tombol. OP07 dibuat untuk kesalahan kecil, jadi tetap akurat. Untuk satu LED dan satu tombol, semuanya bisa.
