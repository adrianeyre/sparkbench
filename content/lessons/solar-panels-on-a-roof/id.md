## title

Panel surya di atap

## summary

Panel di atap memberi daya ke inverter, yang menyalakan lampu-lampu rumah. Panel harus memberi daya lebih besar dari yang mereka pakai.

## overview

Panel surya di atap menghadap matahari. Masing-masing memberi sampai sekitar 300 W di bawah matahari penuh. **Inverter** mengubah arus searahnya menjadi listrik seperti PLN untuk rumah.

Inverter tidak sempurna. Ia kehilangan sedikit daya sebagai panas, dan memakai sedikit untuk dirinya sendiri. Jadi panel harus memberi lebih dari yang dipakai lampu dan peralatan lain.

Saat matahari tertutup awan, panel memberi lebih sedikit. Rumah sungguhan juga tersambung ke PLN, yang menutup kekurangannya.

## components

- **Panel surya**: 300 W di bawah matahari penuh.
- **Inverter**: efisiensi sekitar 90 %, dan memakai 10 W untuk dirinya sendiri.
- **Dua lampu**: lampu 100 W di dapur dan 60 W di lorong.

## circuit

Tekan **Jalankan**. Kedua lampu menyala. Pilih panel surya untuk melihat tegangan dan arusnya.

Geser **Sinar matahari** ke bawah perlahan. Mula-mula lampu tetap menyala. Saat panel tidak bisa lagi memberi daya yang cukup, tegangannya turun dan inverter mati.

## maths

Lampu-lampu memakai {{ kitchen.wattage + hall.wattage : W }}. Inverter menambah 10 W dan efisiensinya 90 %, jadi panel harus memberi:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Simulator mengukur {{ P(panel) }} keluar dari panel.

## deeper:mppt

Panel memberi daya terbesarnya pada satu tegangan, di sini sekitar 31 V: titik daya maksimumnya. Inverter sungguhan terus menggeser tegangan masukannya untuk menemukan titik itu saat cahaya berubah. Ini disebut MPPT, pelacakan titik daya maksimum. Panel atap sering dirangkai berderet sepuluh atau lebih, jadi inverter melihat beberapa ratus volt.
