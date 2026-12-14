<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Kompas bergaya QMC5883L** ini adalah magnetometer tiga sumbu. Ia mengukur medan magnet Bumi, dan dari dua komponen datarnya papan bisa menghitung ke arah mana modul menghadap: arah hadapnya, dari 0° (utara) lalu 90° (timur).

Ia ada di papan kecil dengan lima pin: VCC, GND, SCL, SDA, dan DRDY. Ia menjawab di alamat I2C 0x0D, punya regulator dan pull-up sendiri sehingga bekerja dari 3,3 V atau 5 V, dan DRDY menjadi tinggi selagi ada pembacaan baru yang siap. Papan lama memakai HMC5883L, yang menjawab di 0x1E dengan peta register berbeda; kebanyakan modul yang dijual sekarang memakai QMC5883L.

Pegang secara datar dengan panah X menunjuk ke arah yang ingin kamu ketahui. Motor, magnet, dan baja di dekatnya mengacaukannya. Cocok untuk arah robot, kompas digital, dan mencari utara.
