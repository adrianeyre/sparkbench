<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pembaca RFID RC522** membaca kartu dan gantungan kunci yang dipegang beberapa sentimeter darinya, lewat radio 13,56 MHz. Lingkaran tembaga di sekeliling papan adalah antenanya. Setiap kartu punya ID unik, UID-nya, yang dibaca papan lewat SPI untuk membedakan satu kartu dari yang lain.

Kartunya MIFARE Classic 1K: selain UID, masing-masing menyimpan 1 KB memori dalam 64 blok berisi 16 byte. Program bisa membaca dan menulis blok setelah memberikan kunci yang benar, jadi kartu bisa membawa nama, saldo, atau hitungan. Blok 0 menyimpan UID dan tidak bisa diubah.

Di simulator, Stimulus **Tag di pembaca** mendekatkan kartu, gantungan kunci, atau kartu tak dikenal ke pembaca, atau tidak ada. Masing-masing punya UID sendiri, dan apa yang ditulis Program ke kartu tetap di sana selama sisa simulasi.

Ia hanya bekerja pada 3,3 V: 5 V di Pin 3.3V-nya merusaknya. Pin SDA-nya adalah chip select SPI.

Cocok untuk kunci pintu, masuk dengan kartu, dan apa pun yang terbuka untuk kartu yang tepat.
