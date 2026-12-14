## title

Saklar motor dengan transistor daya

## summary

Transistor NPN daya bisa membawa arus yang dibutuhkan motor. Pakai satu untuk menjalankan motor.

## complete

Motormu berjalan. Arus kecil melalui resistor basis membuat arus yang jauh lebih besar mengalir melalui motor. TIP31C, TIP41C, MJE3055, atau BD139 semuanya bisa melakukan pekerjaan ini. Dioda menahan lonjakan yang dibuat motor saat berhenti.

## step:add-transistor

Tambahkan **transistor NPN daya**. **TIP31C** adalah awal yang bagus. **TIP41C**, **MJE3055**, atau **BD139** juga bisa. Emiternya (E) ke kabel hitam. Basisnya (B) di dekat resistor 470 Ω. Kolektornya (C) di dekat kaki bawah motor.

## step:add-button

Tambahkan **tombol tekan** dari kabel merah ke resistor 470 Ω. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. Motor berputar.

## hint:needs-transistor

Seret transistor NPN daya dari laci **Komponen**. TIP31C adalah pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:emitter-not-to-minus

Emiter (E) harus satu kolom dengan kabel hitam, supaya tersambung ke −.

## hint:base-not-to-resistor

Basis (B, kaki tengah) harus satu kolom dengan resistor 470 Ω.

## hint:collector-not-to-motor

Kolektor (C) harus satu kolom dengan kaki bawah motor.

## hint:needs-button

Seret tombol tekan dari laci **Komponen**.

## hint:motor-current

Arus motor belum tepat.

## hint:motor-off

Motor tidak berjalan. Tahan tombol dengan **Tekan dan tahan**. Periksa tombol menyambungkan kabel merah ke resistor 470 Ω.

## deeper:tab

Transistor daya punya tab logam. Tab itu membawa panas pergi. Motor bisa menarik satu ampere atau lebih, dan transistor TO-92 kecil akan terbakar. TIP31C membawa 3 A, TIP41C 6 A, dan MJE3055 10 A.
