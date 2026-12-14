<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modul **MQ-7** membawa sensor gas yang mencium **karbon monoksida (CO)**. Di dalam tutup jaring, manik timah dioksida dipanaskan sampai beberapa ratus derajat; makin banyak gas di udara, makin rendah hambatannya. Ia mendeteksi dari sekitar 20 sampai 2000 ppm.

Modul punya empat pin: **VCC** (5 V), **GND**, **AO**, dan **DO**. **AO** adalah tegangan pada resistor beban yang seri dengan sensor, jadi naik saat gas naik: baca dengan `analogRead`. **DO** menjadi rendah saat AO melewati level yang diatur knob biru, untuk alarm sederhana tanpa program.

Pemanas menarik sekitar 150 mA, terlalu besar untuk pin 3,3 V papan, dan butuh sekitar 30 s untuk panas: sampai saat itu AO membaca tinggi. MQ-7 asli seharusnya menggilir pemanasnya antara 5 V dan 1,4 V; yang ini membiarkannya menyala terus, seperti kebanyakan modul hobi dipakai. Pakai untuk peringatan karbon monoksida di dekat boiler atau pemanas, jangan pernah sebagai satu-satunya alarm di rumah.
