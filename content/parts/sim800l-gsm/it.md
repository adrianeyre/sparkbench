<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **SIM800L** è un piccolo telefono cellulare 2G su una scheda. Un programma gli manda **comandi AT** via seriale (per esempio `AT+CMGS` per inviare un SMS) e lui può inviare e leggere **SMS**, fare **chiamate** e usare il **GPRS** per richieste web. Qui SMS e chiamate vanno al **telefono simulato**, e le richieste web alla **rete finta**; non si usa mai una rete vera.

L'alimentazione è la parte difficile. VCC ha bisogno di **3,4–4,4 V**, per esempio una cella agli ioni di litio o un convertitore step-down, e deve dare **picchi da 2 A** ogni volta che trasmette. Il pin 3,3 V di una scheda non ce la fa, quindi la tensione cala e il modulo **va in brown-out** e si riavvia. **5 V lo danneggiano.** Metti un grosso condensatore (circa 1000 µF) tra VCC e GND per aiutare con i picchi.

I suoi RXD e TXD usano logica a **2,8 V**: i pin di una scheda a 3,3 V gli vanno bene; da una scheda a 5 V, abbassa TX con un partitore. Usa lo stimolo **Segnale cellulare** per indebolire il segnale; a 0 non trova la rete. Va bene per allarmi che ti mandano un SMS, interruttori a distanza e localizzatori lontani dal Wi-Fi.
