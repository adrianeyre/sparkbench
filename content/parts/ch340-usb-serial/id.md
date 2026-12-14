<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul USB-serial CH340** menyambungkan Pin serial papan ke komputer. Colokkan ke USB, dan Monitor Serial menampilkan apa yang dikirim papan.

Silangkan jalurnya. TXD modul menuju RX papan, dan RXD-nya menuju TX papan. Sambungkan juga ground-nya.

Atur baud rate di Pengaturan-nya agar sama dengan program. Kalau tidak sama, teksnya keluar berantakan.

Sebuah jumper memilih logika 5 V atau 3,3 V. Pin 5V dan 3V3 juga bisa memberi daya rangkaian kecil dari USB.
