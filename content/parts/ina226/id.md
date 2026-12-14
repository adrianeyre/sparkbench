<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226** adalah pemantau arus dan daya. Arus mengalir dari IN+ ke IN− melalui resistor shunt 0,1 Ω di papan, dan chip mengukur tegangan mungil di antara ujung-ujungnya (2,5 µV per hitungan). Ia juga mengukur tegangan di VBUS, sampai 36 V (1,25 mV per hitungan), lalu mengalikan keduanya untuk memberi dayanya.

Papannya punya delapan pin: VCC, GND, SCL, SDA, ALE (peringatan), VBS, IN+, dan IN−. Ia bekerja dari 2,7 V sampai 5,5 V dan menjawab di alamat I2C 0x40 seperti bawaannya; bantalan solder A0 dan A1 memilih alamat lain. Sambungkan VBS ke IN− untuk memantau catu milik beban itu sendiri. ALE turun ke rendah saat sebuah bacaan melewati batas yang diatur papan.

Cocok untuk pemantau baterai, pengisi daya tenaga surya, dan mengukur berapa banyak daya yang dipakai sebuah proyek.
