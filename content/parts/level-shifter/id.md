<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Level shifter** memungkinkan logika 5 V dan logika 3,3 V berbicara dengan aman. Yang ini punya empat kanal, dan sinyal bisa lewat ke kedua arah.

Bentuknya papan kecil dengan sisi tegangan rendah (LV) dan sisi tegangan tinggi (HV). Hubungkan LV ke 3,3 V, HV ke 5 V, dan ground ke keduanya. Setiap kanal memakai satu transistor dengan resistor pull-up di setiap sisi, jadi setiap sisi berada di catunya sendiri.

Pakai setiap kali papan 5 V dan papan 3,3 V harus berbagi sinyal, supaya 5 V tidak pernah sampai ke pin 3,3 V.
