<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF9540** adalah MOSFET kanal-P. Ia bekerja terbalik dari MOSFET kanal-N. Ia menyala saat gate-nya ditarik jauh di bawah source-nya. Jadi ia menyalakan sisi + dari beban, yang disebut high-side switching.

Ia datang dalam badan TO-220 dengan tab logam. Dengan tulisan menghadapmu dan kaki di bawah, kakinya adalah gate, drain, dan source. Tab logamnya tersambung ke drain.

Sambungkan source ke + dan beban dari drain ke ground. Resistor dari gate ke source membuatnya tetap mati. Tarik gate sekitar 10 V lebih rendah untuk menyalakannya.

Pin papan tidak bisa melakukannya sendiri saat catu dayanya di atas tegangan papan itu sendiri. Pakai MOSFET kanal-N kecil atau transistor NPN untuk menarik gate ke bawah.
