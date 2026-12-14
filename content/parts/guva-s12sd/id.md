<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD** adalah sensor cahaya ultraviolet. Fotodiodanya terbuat dari galium nitrida, yang hanya bereaksi terhadap cahaya UV-A dan UV-B (sekitar 240 sampai 370 nm), jadi lampu biasa dan sinar matahari yang terlihat tidak bisa menipunya. Op-amp di papan mengubah arusnya yang mungil menjadi tegangan.

Papannya punya tiga pin: GND, VCC, dan OUT. Ia bekerja dari 2,5 V sampai 5 V. OUT memberi sekitar **0,1 V untuk setiap langkah indeks UV**, jadi bacaan 0,5 V berarti indeks UV 5. Papan membacanya dengan `analogRead`; tidak ada library yang perlu dipelajari.

Cocok untuk pengukur indeks UV, pengingat tabir surya, dan stasiun cuaca.
