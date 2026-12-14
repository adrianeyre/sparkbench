<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il modulo **MQ-135** contiene un sensore di gas che sente **ammoniaca, benzene, fumo e anidride carbonica (CO2)**. Dentro il cappuccio a rete una perlina di biossido di stagno viene scaldata a qualche centinaio di gradi; più gas c'è nell'aria, più la sua resistenza scende. Rileva da circa 10 a 1000 ppm di ammoniaca, e l'aria pulita legge come circa 400 ppm di CO2.

Il modulo ha quattro pin: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** è la tensione ai capi di un resistore di carico in serie col sensore, quindi sale al salire del gas: leggila con `analogRead`. **DO** va basso quando AO supera il livello impostato dalla manopola blu, per un semplice allarme senza programma.

Il riscaldatore assorbe circa 150 mA, troppo per il pin da 3,3 V di una scheda, e ha bisogno di circa 20 s per scaldarsi: fino ad allora AO legge alto. La libreria MQ135 trasforma la lettura in una stima di CO2: l'aria aperta pulita è circa 400 ppm, e sopra circa 1000 ppm una stanza sembra soffocante. Usalo per capire quando una stanza ha bisogno di aria fresca.
