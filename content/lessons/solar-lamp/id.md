## title

Lampu tenaga surya

## summary

Panel surya mengubah sinar matahari menjadi listrik. Inverter mengubahnya menjadi listrik seperti PLN untuk lampu.

## overview

**Panel surya** terdiri dari banyak **sel surya**. Setiap sel mengubah cahaya menjadi tegangan searah yang kecil, sekitar setengah volt. Enam puluh sel berderet memberi sekitar 30 V.

Lampu listrik rumah butuh arus bolak-balik, bukan arus searah. **Inverter** mengubah arus searah menjadi listrik seperti PLN.

Di bawah matahari penuh, panel memberi banyak daya dan lampu menyala. Tetapi saat matahari terbenam, panel tidak memberi apa-apa dan lampu padam. Itulah masalah energi surya.

## components

- **Panel surya**: 100 W di bawah matahari penuh.
- **Inverter**: arus searah masuk, listrik seperti PLN keluar. Butuh setidaknya 21,6 V untuk menyala.
- **Lampu**: 25 W.

## circuit

Tekan **Jalankan**. Di bawah matahari penuh inverter menyala dan lampu bersinar.

Pilih panel surya lalu geser **Sinar matahari** ke bawah sampai 0, seperti malam tiba. Tegangan panel turun, inverter berhenti, dan lampu padam.

## maths

Daya panel adalah tegangannya dikali arusnya:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Inverter kehilangan sedikit daya sebagai panas, jadi panel harus memberi lebih dari yang dipakai lampu.

## deeper:garden-lights

Lampu taman tenaga surya mengatasi masalah malam dengan baterai. Di siang hari, panel kecil mengisi baterai. Saat sensor cahaya melihat hari sudah gelap, rangkaian kecil menyalakan LED, yang bersinar sepanjang malam dari baterai. LED hanya butuh beberapa perseratus watt, jadi panel mungil saja cukup.
