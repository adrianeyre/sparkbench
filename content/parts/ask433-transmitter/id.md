<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pemancar 433 MHz** adalah separuh pengirim dari sambungan radio termurah yang ada. Selama Pin DATA-nya HIGH, ia mengirim gelombang pembawa radio pada 433 MHz; selama DATA LOW, ia diam. Menyalakan dan mematikan gelombang pembawa seperti ini disebut amplitude-shift keying (ASK), atau on-off keying.

Bentuknya papan hijau kecil persegi dengan tiga Pin: DATA, VCC, dan GND. VCC menerima 3 sampai 12 V, dan makin banyak volt makin jauh kirimannya. Kaleng logam bundarnya adalah resonator SAW yang menetapkan frekuensi. Kabel 17 cm yang disolder ke bantalan ANT (seperempat panjang gelombang) membuat jangkauannya jauh lebih panjang.

Sendirian, ia hanya menyalakan gelombang pembawa, jadi papan memakai library RadioHead (`RH_ASK`) untuk mengubah pesan menjadi rentetan pulsa dengan pola awal dan checksum. Penerima 433 MHz pada frekuensi yang sama mendengarnya. Modul yang sama juga ada untuk 315 MHz; pasangan 315 MHz tidak bisa mendengar pasangan 433 MHz. Cocok untuk bel pintu nirkabel, saklar jarak jauh, dan suar sensor sederhana.
