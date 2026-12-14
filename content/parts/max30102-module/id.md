<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102** menyinarkan cahaya merah dan inframerah ke ujung jari dan mengukur berapa banyak yang kembali. Setiap detak jantung mendorong sedikit lebih banyak darah ke jari, yang menyerap sedikit lebih banyak cahaya, jadi pembacaannya turun mengikuti denyut nadimu.

Ia berbicara dengan papan lewat I2C pada alamat 0x57 dan menyimpan hasil bacanya dalam antrean 32 sampel. Program menemukan detak jantung dari pembacaan inframerah, dan membandingkan merah dengan inframerah untuk memperkirakan SpO₂, yaitu berapa banyak oksigen yang dibawa darah.

Dipakai di oksimeter nadi, pemantau detak jantung, dan gadget kebugaran. Jari simulasi tidak pernah menggantikan alat medis yang sebenarnya.
