<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul TP4056** mengisi satu sel Li-ion dari 5 V. Sambungkan 5 V ke IN+ dan IN−, dan selnya ke B+ dan B−.

Pertama ia mengisi dengan arus tetap, yang ditentukan oleh resistor program. Saat sel mencapai 4,2 V, ia menahan 4,2 V dan arusnya perlahan turun. Saat arusnya kecil, ia berhenti. Lampu merah berarti sedang mengisi dan lampu biru berarti penuh.

OUT+ dan OUT− tersambung ke sel, jadi sebuah proyek bisa berjalan darinya. Kalau sel hampir habis, modul memutus OUT− untuk menyelamatkannya. Saat rangkaian berjalan, selnya terisi, jadi tegangannya naik.
