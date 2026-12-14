<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AO3400** adalah MOSFET kanal-N yang sangat kecil. Saking kecilnya, ia dipasang di papan breakout mungil, supaya kamu bisa menancapkannya seperti komponen yang lebih besar. Pin header-nya adalah gate, source, dan drain.

Ia menyala penuh hanya dengan 2,5 V pada gate. Itu membuatnya cocok untuk papan 3,3 V seperti ESP32 atau Pico. Ia bisa menyalakan beberapa ampere.

Sambungkan source ke ground dan beban di antara drain dan +. Tambahkan resistor 10 kΩ dari gate ke source.

Jaga gate di bawah 12 V, kalau tidak lapisan gate tipis di dalamnya akan rusak.
