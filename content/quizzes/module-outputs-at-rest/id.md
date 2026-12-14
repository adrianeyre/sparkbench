## title

Keluaran modul saat diam

## summary

Setiap modul tidak merasakan apa pun yang aneh. Perkirakan tegangan pada pin OUT-nya, atau arus yang dilewatkan ke sebuah LED.

## question:flame-at-rest

Modul sensor api punya catu 5 V dan tidak melihat api. Berapa tegangan pada pin OUT-nya?

## explain:flame-at-rest

Sensor api hanya menarik OUT ke bawah saat melihat api. Saat diam, sebuah resistor di dalam menahan OUT tetap tinggi di tegangan catu: 5 V.

## question:line-sensor-over-white

Sensor pelacak garis punya catu 5 V dan berada 10 cm di atas kertas polos. Berapa tegangan pada pin OUT-nya?

## explain:line-sensor-over-white

Sensor hanya menarik OUT ke bawah saat sangat dekat dengan permukaan. Pada jarak 10 cm, sebuah resistor di dalam menahan OUT tetap tinggi di tegangan catu: 5 V.

## question:knock-at-rest

Modul sensor ketukan punya catu 5 V dan tidak ada yang mengetuk. Berapa tegangan pada pin OUT-nya?

## explain:knock-at-rest

Sensor ketukan menarik OUT ke bawah saat merasakan ketukan. Saat diam, sebuah resistor menahan OUT tetap tinggi di tegangan catu: 5 V.

## question:reed-module-no-magnet

Modul saklar reed punya catu 3,3 V dan tidak ada magnet di dekatnya. Berapa tegangan pada pin OUT-nya?

## explain:reed-module-no-magnet

Magnet menarik OUT ke bawah dengan menutup saklar reed. Tanpa magnet, sebuah resistor menahan OUT tetap tinggi di tegangan catu: 3,3 V.

## question:heat-switch-cool

Modul saklar panas menahan OUT tetap rendah di ruangan yang sejuk. Resistor 330 Ω dan LED merah dipasang dari catu 5 V ke OUT. LED menjatuhkan sekitar 1,8 V. Berapa arus yang mengalir?

## explain:heat-switch-cool

Di ruangan yang sejuk, saklar modul menghubungkan OUT ke ground, sehingga arus punya jalan pulang. Resistor mendapat tegangan 5 − 1,8 = 3,2 V. 3,2 V ÷ 330 Ω kira-kira 9,7 mA.

## question:gas-in-clean-air

Modul sensor gas menahan OUT tetap rendah di udara bersih. Resistor 470 Ω dan LED merah dipasang dari catu 9 V ke OUT. LED menjatuhkan sekitar 1,8 V. Berapa arus yang mengalir?

## explain:gas-in-clean-air

Di udara bersih, saklar modul menghubungkan OUT ke ground. Resistor mendapat tegangan 9 − 1,8 = 7,2 V. 7,2 V ÷ 470 Ω kira-kira 15 mA.

## question:water-module-dry

Modul sensor air menahan OUT tetap rendah selama pad-nya kering. Resistor 1 kΩ dan LED merah dipasang dari catu 5 V ke OUT. LED menjatuhkan sekitar 1,8 V. Berapa arus yang mengalir?

## explain:water-module-dry

Selama pad kering, saklar modul menghubungkan OUT ke ground. Resistor mendapat tegangan 5 − 1,8 = 3,2 V. 3,2 V ÷ 1000 Ω adalah 3,2 mA.

## question:voltage-module-on-nine

Modul sensor tegangan mengukur baterai 9 V. Modul itu membagi tegangan dengan 5. Berapa tegangan pada pin S-nya?

## explain:voltage-module-on-nine

Dua resistor modul membagi tegangan baterai dengan perbandingan 4 banding 1. Pin S mendapat seperlima dari 9 V: 1,8 V.
