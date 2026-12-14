<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sterownik serw PCA9685** daje 16 wyjść PWM z dwóch przewodów I2C, więc jeden mikrokontroler może sterować wieloma serwami albo ściemniać wiele diod LED.

Ustawiasz jego częstotliwość, 50 Hz dla serw, a potem kiedy każde wyjście włącza się i wyłącza w każdym cyklu. Serwa zasila się z zacisku V+ własnym zasilaczem, a nie z mikrokontrolera.

Używa się go do ramion robotów, robotów kroczących i innych projektów z wieloma serwami.
