<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574** memberi papan delapan pin tambahan, **P0** sampai **P7**, lewat I2C. Papan menulis satu byte untuk mengatur kedelapannya sekaligus dan membaca satu byte untuk melihat semuanya.

Pin yang diatur ke 0 menarik kuat ke ground, jadi bisa menyerap arus LED yang disambung dari suplai. Pin yang diatur ke 1 hanya pull-up lemah, jadi tombol ke ground bisa menariknya ke rendah, dan papan membacanya sebagai masukan. Itulah sebabnya setiap pin mulai di 1 dan LED padanya menyala saat pin bernilai 0.

**A0**, **A1**, dan **A2** menentukan alamatnya dari 0x20 sampai 0x27, jadi delapan bisa berbagi satu bus. **INT** menjadi rendah saat masukan berubah, sampai papan membaca pin. Ia bekerja dari 2,5 V sampai 6 V.

Ini chip di backpack di belakang kebanyakan LCD karakter, dan dipakai untuk tombol, LED, dan keypad tambahan.
