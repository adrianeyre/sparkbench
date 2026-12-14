## title

Membaca arus motor dengan ACS712

## summary

ACS712 membawa arus sebuah beban dan memberi tegangan yang mengikutinya. Papan membaca tegangan itu dan menghitung arusnya.

## complete

Pengukur arusmu berfungsi. Seluruh arus motor mengalir lewat ACS712. Pin OUT-nya diam di setengah catu daya, 2,5 V, dan bergeser 185 mV untuk setiap ampere. Papan membaca OUT di Pin A0-nya dan menghitung miliampere.

## step:add-motor

**Sensor arus ACS712** sudah ada di Meja Kerja, tersambung ke papan. IP+ nya ada di kabel merah dan IP− nya menunggu beban. Tambahkan **motor DC**. Kaki + nya masuk ke kolom tempat Kabel IP− ACS712 berakhir. Kaki − nya ke dekat kabel hitam.

## step:run-motor

Tekan **Jalankan** dan buka **Monitor Serial**. Motor mulai berputar dan papan mencetak arusnya dalam miliampere.

## tip:run-motor

Tekan **Jalankan** dan buka **Monitor Serial**.

## hint:needs-motor

Seret **motor DC** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:motor-not-on-ipm

Kaki + motor harus satu kolom dengan ujung Kabel IP− ACS712.

## hint:motor-not-to-minus

Kaki − motor harus satu kolom dengan kabel hitam.

## hint:out-not-on-a0

Kabel OUT ACS712 harus sampai ke Pin **A0** papan. Sudah tersambung: jangan dipindahkan.

## hint:no-reading

Papan belum mencetak pembacaan. Tekan **Jalankan** dan periksa apakah motor sudah terpasang.

## hint:motor-turns

Arus motor belum tepat.

## hint:motor-not-fed

Tidak ada arus yang sampai ke motor. Periksa apakah kedua kakinya ada di kolom yang benar.

## deeper:half-supply

Sensor bisa mengukur arus ke dua arah, jadi arus nol berada di tengah rentangnya: 2,5 V. Komponen 5 A bergeser 185 mV untuk setiap ampere, dari sekitar 1,6 V pada −5 A sampai 3,4 V pada +5 A. Papan dengan pembaca 10-bit melihat langkah sekitar 26 mA.
