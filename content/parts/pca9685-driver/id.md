<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Driver servo PCA9685** membuat 16 keluaran PWM dari dua kabel I2C, jadi satu mikrokontroler bisa mengendalikan banyak servo atau meredupkan banyak LED.

Kamu mengatur frekuensinya, 50 Hz untuk servo, lalu kapan setiap keluaran menyala dan mati dalam tiap siklus. Servo diberi daya dari terminal V+ oleh catu sendiri, bukan dari mikrokontroler.

Dipakai untuk lengan robot, robot berjalan, dan proyek lain dengan banyak servo.
