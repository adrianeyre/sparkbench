<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Kristal jam tangan** adalah kristal kuarsa mungil dalam tabung logam tipis. Ia berdering 32.768 kali sedetik. Angka itu adalah 2 dikalikan dengan dirinya sendiri 15 kali, jadi pencacah yang membaginya dua sebanyak 15 kali berdetak tepat sekali sedetik.

Itulah sebabnya jam dinding dan jam tangan memakainya. Ia terlalu lambat untuk menjadi osilator kristal utama mikrokontroler, yang butuh 0,4 MHz atau lebih.

Dengan gerbang NOT, resistor umpan balik, dan dua kapasitor kecil, ia membuat **osilator Pierce**: keluaran gerbang menjadi gelombang kotak pada frekuensi kristal.
