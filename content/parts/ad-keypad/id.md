<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Keypad AD** menaruh 5 tombol pada satu pin analog. Serangkaian resistor ada di balik tombol-tombolnya, jadi setiap tombol menarik OUT turun ke tegangannya sendiri.

Saat tidak ada tombol ditekan, OUT berada di tegangan catu dan analogRead menghasilkan 1023. Tombol 1 menariknya turun sampai sekitar 0. Tombol lain menghasilkan sekitar 145, 330, 505, dan 740. Program membaca OUT dan memeriksa pembacaan itu masuk ke rentang yang mana.

Jika dua tombol ditekan bersamaan, tombol yang paling dekat dengan awal rangkaian yang menang.

Di Meja Kerja, tekan sebuah tombol saat simulasi berjalan untuk menahannya.
