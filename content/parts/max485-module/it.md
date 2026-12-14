<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo MAX485** trasforma la porta seriale di una scheda in **RS-485**: una sola coppia di fili intrecciati, A e B, che può portare byte per centinaia di metri fino a molte schede. È half duplex, quindi può parlare un solo modulo alla volta. Porta **DE** (abilita il trasmettitore) a HIGH per parlare e porta **RE** a LOW per ascoltare; quasi tutti collegano DE e RE a un unico pin della scheda, HIGH mentre invia e LOW per il resto del tempo. Aspetta che i byte siano usciti (`Serial.flush()`) prima di abbassare DE, altrimenti la fine del messaggio si perde.

**DI** prende il TX della scheda e **RO** passa quello che sente all'RX della scheda. Collega la **A** di ogni modulo ad A e la **B** a B: se sono scambiate, non passa niente. Un bus lungo ha bisogno di una **terminazione da 120 Ω** tra A e B a ogni estremità. Il modulo ne ha una montata; disattiva **Terminazione da 120 Ω montata** su ogni modulo che sta in mezzo a un bus.

Funziona a **5 V**; il suo DI legge senza problemi il TX di una scheda a 3,3 V. Va bene per lunghi collegamenti seriali tra schede, sensori Modbus e macchine in fabbriche e serre.
