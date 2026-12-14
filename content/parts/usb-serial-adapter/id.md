<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Adaptor USB-serial** (sering disebut adaptor FTDI, dari nama chip buatan salah satu pembuatnya) mengubah USB komputer menjadi port serial. Dengannya kamu bisa mengunggah Program ke papan yang tidak punya USB sendiri, seperti papan ala Pro Mini, dan memakai Serial monitor dengannya.

Sambungkan secara bersilang: **TXD** adaptor (yang ia kirim) ke RX papan, **RXD**-nya (yang ia terima) ke TX papan, dan **GND** ke GND. VCC-nya bisa memberi daya ke papan. Pengaturan jumper memilih 5 V atau 3,3 V untuk VCC dan level sinyalnya: samakan dengan papannya, karena 5 V yang masuk ke papan 3,3 V merusaknya.

Pin DTR-nya menjadi LOW saat komputer membuka port, yang mereset papan agar siap untuk Program baru.
