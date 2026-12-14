<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SW-420** adalah modul sensor getaran. Sensornya adalah kaleng mungil dengan pegas di dalamnya: saat modul diam, pegas menyentuh kontak dan saklar tertutup; saat diguncang, kontak terputus berulang kali. Komparator di papan membandingkannya dengan potensiometer sensitivitas biru.

Ia punya tiga pin: VCC, GND, dan DO. Ia bekerja dari 3,3 V sampai 5 V. DO rendah selagi modul diam dan menjadi tinggi selagi diguncang lebih keras dari yang diatur potensiometer; lampu hijau menyala saat DO rendah. Putar potensiometer untuk membuatnya lebih atau kurang sensitif.

Ia memberi tahu papan bahwa sesuatu terguncang, bukan seberapa keras. Cocok untuk alarm ketukan, pemantau mesin cuci, dan alarm anti-maling.
