<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il modulo **MQ-7** contiene un sensore di gas che sente il **monossido di carbonio (CO)**. Dentro il cappuccio a rete una perlina di biossido di stagno viene scaldata a qualche centinaio di gradi; più gas c'è nell'aria, più la sua resistenza scende. Rileva da circa 20 a 2000 ppm.

Il modulo ha quattro pin: **VCC** (5 V), **GND**, **AO** e **DO**. **AO** è la tensione ai capi di un resistore di carico in serie col sensore, quindi sale al salire del gas: leggila con `analogRead`. **DO** va basso quando AO supera il livello impostato dalla manopola blu, per un semplice allarme senza programma.

Il riscaldatore assorbe circa 150 mA, troppo per il pin da 3,3 V di una scheda, e ha bisogno di circa 30 s per scaldarsi: fino ad allora AO legge alto. Il vero MQ-7 dovrebbe alternare il riscaldatore tra 5 V e 1,4 V; questo lo tiene acceso, come si usa la maggior parte dei moduli per hobbisti. Usalo per un avviso di monossido di carbonio vicino a una caldaia o a una stufa, mai come unico allarme in una casa.
