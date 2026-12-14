<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modul **MQ-3** membawa sensor gas yang mencium **uap alkohol**. Di dalam tutup jaring, manik timah dioksida dipanaskan sampai beberapa ratus derajat; makin banyak gas di udara, makin rendah hambatannya. Ia mendeteksi dari sekitar 0,05 sampai 10 mg/L alkohol di udara.

Modul punya empat pin: **VCC** (5 V), **GND**, **AO**, dan **DO**. **AO** adalah tegangan pada resistor beban yang seri dengan sensor, jadi naik saat gas naik: baca dengan `analogRead`. **DO** menjadi rendah saat AO melewati level yang diatur knob biru, untuk alarm sederhana tanpa program.

Pemanas menarik sekitar 150 mA, terlalu besar untuk pin 3,3 V papan, dan butuh sekitar 10 s untuk panas: sampai saat itu AO membaca tinggi. Alat tes napas alkohol memakai sensor yang sama, dengan kalibrasi terhadap sampel yang diketahui. Pakai untuk proyek alat uji napas dan untuk mendeteksi minuman keras yang tumpah.
