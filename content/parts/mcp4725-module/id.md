<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4725** adalah pengubah digital-ke-analog. Papan mengirimkan angka dari 0 sampai 4095 lewat I2C, dan **OUT** memberi tegangan stabil dari 0 V sampai suplai dalam 4096 langkah. Pada 5 V, setiap langkah sekitar 1,2 mV.

Ia juga bisa menyimpan angka itu di EEPROM-nya sendiri. Lalu ia mulai dengan tegangan itu setiap kali diberi daya, sebelum papan mana pun berbicara padanya. Menyimpan butuh sekitar 25 ms.

**A0** memilih antara dua alamat: 0x62 saat rendah (seperti yang ditinggalkan modul) dan 0x63 saat HIGH. Modul ini punya pull-up sendiri di SDA dan SCL. Ia bekerja dari 2,7 V sampai 5,5 V.

Dipakai untuk membuat tegangan tetap yang stabil, bentuk gelombang lambat, dan sinyal uji untuk rangkaian analog.
