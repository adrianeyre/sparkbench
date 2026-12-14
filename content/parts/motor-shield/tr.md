<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Motor shield'ı**, Uno ya da Mega tarzı bir kartın üstüne takılan ve motorları çalıştıran bir Shield'dır. Üzerinde iki L293D motor sürücü çipi ve bir 74HC595 mandal çipi vardır. Birlikte dört DC motoru (M1'den M4'e) ya da iki step motoru (M1 ile M2, M3 ile M4) her birini kendi hızında ileri ya da geri sürerler.

Motorların yönleri, 8, 4, 12 ve 7 numaralı pinlerdeki mandal üzerinden tek bir bayt olarak gider. Her DC motorun hızı kendi pininde PWM'dir: M1 için 11, M2 için 3, M3 için 6 ve M4 için 5. İki servo başlığı 10 (SER1) ve 9 (SERVO_2) numaralı pinlerdedir.

Motorlar kartın USB'sinin verebileceğinden fazla akım çeker, bu yüzden **EXT_PWR** klemensinde kendi beslemelerini alırlar. EXT_PWR'de hiçbir şey yokken motorlar dönmez. C'de `AFMotor` kütüphanesini kullanırsınız: `AF_DCMotor motor(1);`, sonra `motor.setSpeed(200);` ve `motor.run(FORWARD);`.
