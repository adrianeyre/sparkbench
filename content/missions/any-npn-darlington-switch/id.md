## title

Saklar Darlington NPN

## summary

Transistor Darlington menyimpan dua transistor dalam satu casing. Pakai satu untuk menyalakan LED dari sebuah tombol.

## complete

Saklar Darlington-mu bekerja. Dua transistor dalam satu casing memberi penguatan yang sangat besar, jadi arus basis yang kecil menyalakan LED. MPSA13, TIP122, atau Darlington NPN biasa semuanya bisa melakukan tugas ini. Darlington butuh sekitar 1,4 V di basisnya, dan ia tidak pernah menyala penuh.

## step:add-darlington

Tambahkan **transistor Darlington NPN**. **MPSA13** awal yang bagus. **TIP122** atau **Darlington NPN** biasa juga bisa. Emitor (E)-nya ke kabel hitam. Basis (B)-nya ke resistor 10 kΩ. Kolektor (C)-nya ke kaki pendek LED.

## step:add-button

Tambahkan **tombol tekan** dari kabel merah ke resistor 10 kΩ. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. LED menyala.

## hint:needs-darlington

Seret transistor Darlington NPN dari laci **Komponen**.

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

## deeper:gain

Darlington punya penguatan ribuan kali, jadi ia bisa menyalakan beban besar dari arus yang sangat kecil. Harganya adalah tegangan: dua penurunan basis–emitor, sekitar 1,4 V. TIP122 juga punya resistor kecil di dalamnya, jadi ia butuh arus basis lebih besar daripada MPSA13. Itu sebabnya Misi ini memakai 10 kΩ, bukan 1 MΩ. TIP122 bisa membawa 5 A.
