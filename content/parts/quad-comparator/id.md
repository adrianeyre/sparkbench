<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM339** berisi empat komparator dalam satu chip. Komparator memeriksa masukan mana yang tegangannya lebih tinggi dan mengalihkan keluarannya untuk menyatakannya.

Ini chip 14 pin dengan takik atau titik penanda pin 1. Pin 3 ke catu positif dan pin 12 ke ground. Keluarannya open-collector: bisa menarik ke ground tetapi tidak bisa mendorong ke atas. Setiap keluaran butuh resistor pull-up ke catu agar menjadi tinggi.

Pakai untuk membuat detektor jendela yang mendeteksi tegangan terlalu tinggi atau terlalu rendah, dan pengukur level dengan LED.
