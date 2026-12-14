<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il modulo **MQ-3** contiene un sensore di gas che sente i **vapori di alcol**. Dentro il cappuccio a rete una perlina di biossido di stagno viene scaldata a qualche centinaio di gradi; più gas c'è nell'aria, più la sua resistenza scende. Rileva da circa 0,05 a 10 mg/L di alcol nell'aria.

Il modulo ha quattro pin: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** è la tensione ai capi di un resistore di carico in serie col sensore, quindi sale al salire del gas: leggila con `analogRead`. **DO** va basso quando AO supera il livello impostato dalla manopola blu, per un semplice allarme senza programma.

Il riscaldatore assorbe circa 150 mA, troppo per il pin da 3,3 V di una scheda, e ha bisogno di circa 10 s per scaldarsi: fino ad allora AO legge alto. Gli etilometri usano lo stesso sensore, con una calibrazione su campioni noti. Usalo per progetti di etilometro e per rilevare liquori versati.
