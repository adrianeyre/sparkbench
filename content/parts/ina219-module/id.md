<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219** mengukur arus dan tegangan dan mengirim keduanya ke papan lewat I2C. Arus masuk di **VIN+**, melewati resistor shunt 0,1 Ω, dan keluar di **VIN−**. Chip mengukur tegangan kecil di shunt dan menghitung arusnya dari situ.

Ia juga mengukur tegangan di VIN−, jadi bisa menghitung daya juga. Ia membaca sampai 3,2 A dan 26 V. Jumper solder mengatur alamatnya ke 0x40, 0x41, 0x44, atau 0x45.

Dipakai untuk melihat berapa yang ditarik motor, strip LED, atau panel surya, dan di pemantau baterai.
