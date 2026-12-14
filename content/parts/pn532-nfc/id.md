<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul PN532** membaca tag **NFC 13,56 MHz** dan kartu MIFARE, tag yang sama dengan RC522, dan bisa membaca nomor setiap tag (UID-nya) serta memorinya. Antena tercetaknya adalah kumparan tempat kamu mendekatkan tag.

Modul ini bisa berbicara dengan tiga cara, dipilih dengan dua **sakelar DIP**-nya (pengaturan **Antarmuka**): **I2C** di SDA dan SCL pada alamat **0x24**, **SPI** di header 8 pin (SCK, MISO, MOSI, dan SS), atau **UART** pada 115200 baud dengan TXD di pin SDA dan RXD di SCL. Program harus memakai cara yang sama dengan sakelarnya.

Berkat regulatornya, modul ini bisa bekerja dengan **3,3 V atau 5 V**. Pakai Stimulus **Tag di depan pembaca** untuk memilih tanpa tag, kartu, gantungan kunci, atau kartu yang tidak dikenal. Cocok untuk kunci pintu, pembaca seperti untuk pembayaran nirsentuh, dan membaca stiker NFC.
