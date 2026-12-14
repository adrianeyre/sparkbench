<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **VL53L0X** è un sensore di distanza laser. Invia un impulso di luce laser infrarossa invisibile e misura quanto tempo impiega la luce a rimbalzare: il suo tempo di volo. Questo dà la distanza in millimetri, da pochi centimetri fino a circa 2 m, e non importa di che colore sia il bersaglio.

Sta su una piccola scheda con un connettore a sei pin: VIN, GND, SCL, SDA, GPIO1 e XSHUT. Funziona a 3,3 V o 5 V e risponde all'indirizzo I2C 0x29. Tieni XSHUT basso e si spegne; è così che dai indirizzi diversi a due sensori: tieni spento uno, cambia l'indirizzo dell'altro, poi lascia partire il primo. GPIO1 va basso quando una lettura è pronta.

Ogni lettura richiede per impostazione predefinita circa 33 ms; un budget di tempo più lungo dà letture più stabili. Va bene per rilevare ostacoli nei robot, riconoscere la mano e misurare con precisione piccole distanze.
