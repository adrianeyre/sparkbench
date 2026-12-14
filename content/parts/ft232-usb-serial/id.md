<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul USB-serial FT232** menyambungkan Pin serial papan ke komputer, seperti CH340. Pin-nya mengikuti urutan FTDI standar: GND, CTS, VCC, TXD, RXD, DTR.

TXD menuju RX chip, dan RXD menuju TX-nya. Sambungkan ground-nya.

DTR menjadi rendah saat komputer membuka port. Lewat kapasitor 100 nF, ia bisa me-reset chip ala Arduino sehingga chip itu memulai programnya lagi.

Atur baud rate di Pengaturan-nya agar sama dengan program.
