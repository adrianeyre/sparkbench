<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor kecepatan** ini adalah sensor optik bercelah dengan roda encoder 20 celah. LED inframerah bersinar melintasi celah ke fototransistor, dan komparator LM393 mengubahnya menjadi sinyal digital yang bersih. Saat roda berputar, **OUT** menjadi tinggi selama sebuah sirip menghalangi cahaya dan rendah selama sebuah celah meloloskannya.

Papannya punya tiga pin: VCC, GND, dan OUT, dan bekerja dari 4,5 V sampai 5,5 V. Rodanya memberi **20 pulsa setiap putaran**, jadi papan yang menghitungnya (sebaiknya dengan interrupt) bisa menghitung kecepatannya: pulsa dalam satu detik ÷ 20 × 60 memberi putaran per menit.

Cocok untuk mengukur kecepatan dan jarak tempuh roda robot, kecepatan kipas, dan takometer.
