<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4511** mengubah bilangan 4 bit menjadi angka pada display 7 segmen. Ia menggerakkan display katoda bersama, dengan resistor pada setiap segmen.

Taruh bilangannya di A, B, C, dan D dalam biner. A bernilai 1, B 2, C 4, dan D 8. Bilangan di atas 9 tidak menampilkan apa-apa.

Jaga LT̄ dan BĪ tetap tinggi, kalau tidak semua segmen menyala atau tidak ada yang menyala. Selama LE rendah, display mengikuti masukan. Buat LE tinggi dan ia menahan bilangannya.

Ia bekerja dari 3 V sampai 15 V. Perhatikan angka 6 dan 9-nya: keduanya tidak punya ekor, jadi 6 terlihat seperti b kecil.
