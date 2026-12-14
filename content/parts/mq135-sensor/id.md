<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modul **MQ-135** membawa sensor gas yang mencium **amonia, benzena, asap, dan karbon dioksida (CO2)**. Di dalam tutup jaring, manik timah dioksida dipanaskan sampai beberapa ratus derajat; makin banyak gas di udara, makin rendah hambatannya. Ia mendeteksi dari sekitar 10 sampai 1000 ppm amonia, dan udara segar terbaca seperti sekitar 400 ppm CO2.

Modul punya empat pin: **VCC** (5 V), **GND**, **AO**, dan **DO**. **AO** adalah tegangan pada resistor beban yang seri dengan sensor, jadi naik saat gas naik: baca dengan `analogRead`. **DO** menjadi rendah saat AO melewati level yang diatur knob biru, untuk alarm sederhana tanpa program.

Pemanas menarik sekitar 150 mA, terlalu besar untuk pin 3,3 V papan, dan butuh sekitar 20 s untuk panas: sampai saat itu AO membaca tinggi. Pustaka MQ135 mengubah pembacaan menjadi perkiraan CO2: udara segar di luar sekitar 400 ppm, dan di atas sekitar 1000 ppm ruangan terasa pengap. Pakai untuk tahu kapan ruangan butuh udara segar.
