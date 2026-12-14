<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Shield motor** adalah Shield yang ditumpuk di atas papan ala Uno atau Mega untuk menjalankan motor. Ia membawa dua chip driver motor L293D dan satu chip latch 74HC595. Bersama-sama, mereka menggerakkan empat motor DC (M1 sampai M4) atau dua motor stepper (M1 dengan M2, dan M3 dengan M4), masing-masing maju atau mundur dengan kecepatannya sendiri.

Arah motor-motor dikirim sebagai satu byte lewat latch di pin 8, 4, 12, dan 7. Kecepatan setiap motor DC berupa PWM di pinnya sendiri: 11 untuk M1, 3 untuk M2, 6 untuk M3, dan 5 untuk M4. Dua header servo ada di pin 10 (SER1) dan 9 (SERVO_2).

Motor menarik arus lebih besar daripada yang bisa diberikan USB papan, jadi motor mendapat catu sendiri di terminal **EXT_PWR**. Jika tidak ada apa pun di EXT_PWR, motornya tidak berputar. Di C kamu memakai library `AFMotor`: `AF_DCMotor motor(1);`, lalu `motor.setSpeed(200);` dan `motor.run(FORWARD);`.
