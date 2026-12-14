<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **ventola PC a 4 pin** è una ventola da computer a 12 V che puoi controllare.

Il filo blu è il PWM. Mandagli un segnale PWM per impostare la velocità. Senza segnale, va al massimo.

Il filo verde è il tachimetro. Dà due impulsi a ogni giro. È a open drain, quindi dagli una resistenza di pull-up. Conta gli impulsi per calcolare la velocità.

Collega il GND della ventola al GND della scheda.
