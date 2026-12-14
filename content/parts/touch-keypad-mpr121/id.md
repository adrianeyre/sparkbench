<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Keypad sentuh** punya 12 pad, 0 sampai 11, yang merasakan jarimu tanpa bagian bergerak. Chip ala MPR121 mengukur setiap pad. Jari di dekat pad mengubah seberapa banyak muatan yang ditahannya, dan bacaannya turun.

Chip berbicara lewat **I2C** di alamat 0x5A, atau 0x5B sampai 0x5D jika kamu mengubahnya. Pin **IRQ**-nya menjadi LOW saat sentuhan dimulai atau berakhir. Ia dilepas saat Program membaca pad mana yang disentuh.

Ia bekerja pada 3,3 V. Menyambungkannya ke 5 V bisa merusaknya.

Di Meja Kerja, sentuh sebuah pad saat simulasi berjalan untuk menahannya.
