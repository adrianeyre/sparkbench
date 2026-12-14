<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300** membaca tag EM4100 **125 kHz**, jenis kartu dan gantungan kunci lama yang dipakai untuk pintu dan mesin absen. Ia tidak butuh library untuk mulai: saat tag mendekat ke kumparan antena datarnya, ia mengirim ID tag lewat **TX** pada **9600 baud**, terus-menerus selama tag masih di sana.

Setiap pesan berisi 14 byte: **0x02** untuk mulai, **10 karakter hex** (satu byte versi dan ID 4 byte), **2 karakter hex** checksum (kelima byte di-XOR bersama), dan **0x03** untuk mengakhiri. Sambungkan TX-nya ke RX papan; RX-nya tidak dipakai.

Ia hanya bekerja dengan **5 V**. Tag-nya tidak sama dengan kartu MIFARE 13,56 MHz: RC522 atau PN532 tidak bisa membacanya, dan ia juga tidak bisa membaca tag mereka. Pakai Stimulus **Tag di depan pembaca** untuk memilih tag. Cocok untuk akses pintu, mesin absen, dan tempat makan hewan peliharaan yang mengenali setiap tag.
