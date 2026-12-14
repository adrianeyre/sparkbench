## title

Tukar transistor saklar

## summary

Banyak transistor NPN kecil mengerjakan hal yang sama. Pakai salah satunya untuk menyalakan LED dari sebuah tombol.

## complete

LED-mu menyala. BC337, BC548, BC549, BC550, 2N4401, S8050, 2N5551, atau MPSA42 semuanya bisa melakukan tugas ini. Mereka berbeda dalam penguatan, arus yang dibawa, dan tegangan yang ditahan. Untuk saklar LED kecil, semuanya bekerja.

## step:add-transistor

Tambahkan **transistor NPN** kecil. **BC337** awal yang bagus. **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551**, atau **MPSA42** juga bisa. Emitor (E)-nya ke kabel hitam. Basis (B)-nya ke resistor 10 kΩ. Kolektor (C)-nya ke kaki pendek LED.

## step:add-button

Tambahkan **tombol tekan** dari kabel merah ke resistor 10 kΩ. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. LED menyala.

## hint:needs-transistor

Seret transistor NPN kecil dari laci **Komponen**. BC337 pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:emitter-not-to-minus

Emitor (E) harus satu kolom dengan kabel hitam, supaya tersambung ke −.

## hint:base-not-to-resistor

Basis (B, kaki tengah) harus satu kolom dengan resistor 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) harus satu kolom dengan kaki pendek LED.

## hint:needs-button

Seret tombol tekan dari laci **Komponen**.

## hint:led-current

Arus LED belum tepat.

## hint:led-off

LED mati. Tahan tombol dengan **Tekan dan tahan**. Periksa bahwa tombol menyambungkan kabel merah ke resistor 10 kΩ.

## deeper:lookalikes

Transistor-transistor ini mirip dan semuanya memakai tiga kaki yang sama: E, B, dan C. Nomornya menunjukkan perbedaannya. BC337 membawa hingga 800 mA. 2N5551 dan MPSA42 menahan tegangan yang jauh lebih tinggi, di atas 100 V. 2N4401 dan S8050 adalah pilihan serba guna. Semua itu tidak penting untuk satu LED kecil, jadi yang mana saja bisa.
