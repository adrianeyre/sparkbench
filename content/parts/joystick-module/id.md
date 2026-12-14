<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul joystick** adalah tongkat jempol pada papan kecil. Di bawah tongkat ada dua potensiometer 10 kΩ. Satu untuk kiri dan kanan, di VRx. Yang lain untuk bawah dan atas, di VRy.

Saat tongkat di tengah, setiap keluaran berada di setengah catu, jadi analogRead memberi sekitar 512. Dorong sampai ujung dan pembacaannya mendekati 0 atau mendekati 1023.

Tekan tongkat ke bawah untuk menghubungkan SW ke GND. SW tidak punya pull-up, jadi pakai INPUT_PULLUP.

Di Meja Kerja, seret tongkat saat simulasi berjalan. Lepaskan dan ia melenting kembali ke tengah.
