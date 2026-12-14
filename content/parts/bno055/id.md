<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055** adalah sensor orientasi absolut. Seperti sensor sembilan sumbu lainnya, ia punya akselerometer, giroskop, dan kompas, tetapi ia juga punya prosesor kecil yang menggabungkan bacaan mereka. Jadi ia langsung memberi arah hadap, guling, dan angguk dalam derajat, tanpa hitungan di papan.

Papannya punya sembilan pin: VIN, GND, SDA, SCL, RST, INT, ADR, PS0, dan PS1. Regulatornya membuatnya bisa bekerja dari 3 V sampai 5 V. Ia menjawab di alamat I2C 0x28, atau 0x29 dengan ADR tinggi. Ia butuh sekitar dua pertiga detik untuk mulai; menahan RST rendah akan meresetnya.

Cocok untuk robot yang perlu tahu ke mana ia menghadap, gimbal kamera, dan pelacak gerak. Pada robot di Arena, ia membaca posisi robot yang sebenarnya.
