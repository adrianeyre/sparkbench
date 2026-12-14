## title

Sakelar Darlington PNP

## summary

Darlington PNP menyakelar di sisi +. Tarik basisnya ke bawah dan arus besar mengalir.

## complete

Sakelar Darlington-mu bekerja. Basis ditahan tinggi, jadi LED mulai dalam keadaan mati. Tombol menarik basis ke bawah, dan penguatan Darlington yang sangat besar membiarkan sekitar 15 mA mengalir lewat LED. TIP127 atau Darlington PNP biasa bisa melakukan tugas ini.

## step:add-darlington

Tambahkan **Transistor Darlington PNP**. **TIP127** adalah awal yang bagus. **Darlington PNP** biasa juga boleh. Emitor (E)-nya ke kabel merah. Basis (B)-nya di antara kedua resistor 10 kΩ. Kolektor (C)-nya di dekat resistor LED. Tekan **Jalankan**. LED tetap mati.

## step:add-button

Tambahkan **tombol tekan** dari resistor 10 kΩ bawah ke kabel hitam. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. Basis ditarik ke bawah, dan LED menyala.

## hint:needs-darlington

Seret transistor Darlington PNP dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:emitter-not-to-plus

Emitor (E) PNP ke +. Letakkan di kolom kabel merah.

## hint:base-not-to-divider

Basis (B) harus satu kolom dengan titik di antara kedua resistor 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) harus satu kolom dengan resistor LED.

## hint:led-on-too-soon

LED menyala sebelum tombol ditekan. Periksa kaki-kakinya: emitor ke +, basis di antara kedua resistor.

## hint:needs-button

Seret tombol tekan dari laci **Komponen**.

## hint:led-current

Arus LED belum benar.

## hint:led-off

LED mati. Tahan tombol dengan **Tekan dan tahan**.

## deeper:mirror

Darlington PNP adalah cermin dari yang NPN: TIP127 berpasangan dengan TIP122. Keduanya mampu membawa sampai 5 A, dan keduanya butuh sekitar 1,4 V antara emitor dan basis untuk menyala.
