<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Pro Mini** adalah papan mungil yang dibuat di sekitar ATmega328P, chip yang sama dengan papan ala Uno, tetapi tanpa soket USB dan tanpa chip USB-ke-serial. Itu membuatnya kecil dan murah untuk rakitan yang papannya tetap di dalam.

Untuk mengunggah Program atau memakai Serial monitor, sambungkan **adaptor USB-serial** ke header pemrograman enam pinnya: TXD adaptor ke RXI papan, RXD-nya ke TXO papan, dan GND ke GND. Tanpa adaptor, teks Serial dari papan tidak pergi ke mana-mana.

Beri daya dengan 5 V atau 3,3 V yang stabil di VCC, atau dengan 6–12 V di RAW lewat regulatornya sendiri. Pengaturannya memilih 5 V atau 3,3 V. Lebih dari 5,5 V di VCC, lebih dari 12 V di RAW, atau daya yang terbalik akan merusaknya.
