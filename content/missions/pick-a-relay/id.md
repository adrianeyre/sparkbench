## title

Pilih relai

## summary

Relai adalah saklar yang digerakkan magnet. Kumparannya butuh tegangan yang tepat: 3, 5, 12, atau 24 V.

## complete

Kumparan membuat relai berpindah, dan kontaknya menyalakan LED. Relai 3 V, 5 V, 12 V, atau 24 V semuanya bekerja, tetapi masing-masing butuh catu yang cocok dengan kumparannya. Kumparan dan kontak tidak tersambung, jadi rangkaian kecil bisa menyalakan rangkaian lain.

## step:add-relay

Sebuah LED hijau dengan resistor 1 kΩ sudah ada di papan. Tambahkan **relai**. Pin **C1**-nya ke kabel merah dan pin **C2**-nya ke kabel hitam. Pin **COM**-nya ke kabel merah, dan pin **NO**-nya ke resistor. Pakai **relai 12 V**, atau yang lain: **3 V**, **5 V**, atau **24 V**.

## step:match-coil

Pilih **Catu daya DC** dan atur **Tegangan**-nya agar cocok dengan kumparan relai: 12 V untuk relai 12 V. Tekan **Jalankan**. Relai berpindah dan LED menyala.

## tip:match-coil

Pilih **Catu daya DC** dan atur **Tegangan**-nya agar cocok dengan kumparan relai. Tekan **Jalankan**.

## hint:needs-relay

Seret relai dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:coil1-not-to-plus

Pin C1 relai harus satu kolom dengan kabel merah.

## hint:coil2-not-to-minus

Pin C2 relai harus satu kolom dengan kabel hitam.

## hint:com-not-to-plus

Pin COM relai harus satu kolom dengan kabel merah.

## hint:no-not-to-lamp

Pin NO relai harus satu kolom dengan kaki bebas resistor.

## hint:coil-current

Arus kumparan belum tepat.

## hint:coil-weak

Hampir tidak ada arus mengalir lewat kumparan. Apakah kumparan berada di antara kabel merah dan hitam?

## hint:lamp-current

Arus LED belum tepat.

## hint:lamp-dark

LED gelap, jadi relai belum berpindah. Atur tegangan **Catu daya DC** agar cocok dengan kumparan relai.

## deeper:coil-voltages

Kumparan relai bekerja seperti resistor. Kumparan relai 5 V sekitar 70 Ω, jadi menarik sekitar 70 mA pada 5 V. Kumparan 12 V sekitar 400 Ω dan menarik 30 mA. Kumparan 24 V sekitar 1600 Ω dan menarik 15 mA. Relai butuh sekitar tiga perempat tegangan kumparannya untuk menarik, dan melepas pada sekitar sepersepuluh.
