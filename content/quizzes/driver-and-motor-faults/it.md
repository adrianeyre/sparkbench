## title

Driver e motori con un guasto

## summary

Ogni circuito dovrebbe funzionare, ma qualcosa non va. Trovalo.

## question:kicker-flyback

Un transistor dovrebbe azionare questo solenoide da 5 V quando si accende, ma il circuito va in cortocircuito. Cosa non va?

## hint:kicker-flyback

Guarda il diodo ai capi del solenoide. In che verso dovrebbe guardare la sua striscia?

## explain:kicker-flyback

Il diodo è al contrario. La sua striscia deve guardare verso +, così conduce solo quando la bobina dà il colpo di ritorno. Girato, collega + al transistor e manda in cortocircuito l’alimentazione.

## question:sn754410-enable

Questo SN754410 dovrebbe far girare il motore, ma il motore resta fermo. L’interruttore è acceso. Cosa non va?

## hint:sn754410-enable

Un ponte ha bisogno che il suo piedino di abilitazione sia tenuto alto prima di pilotare il motore.

## explain:sn754410-enable

Il piedino 1, quello di abilitazione, non è collegato a +. Con l’abilitazione bassa, le uscite del chip restano spente, qualunque cosa dicano gli ingressi.

## question:tb6612-standby

Questo TB6612FNG dovrebbe far girare il motore, ma il motore resta fermo. Cosa non va?

## hint:tb6612-standby

Il TB6612FNG ha un piedino che accende o spegne l’intero chip.

## explain:tb6612-standby

STBY, il piedino di standby, non è collegato a +. Il chip resta addormentato finché STBY non va alto, quindi il motore non riceve nulla.

## question:l298n-ground

Questo modulo L298N dovrebbe far girare il motore, ma non succede niente. Cosa non va?

## hint:l298n-ground

Un modulo driver ha bisogno di una via di ritorno verso il lato − dell’alimentazione.

## explain:l298n-ground

Il piedino GND del modulo non è collegato alla guida −. Senza massa, nessuna corrente può attraversare il modulo, quindi il motore non gira.

## question:uln2803-ground

Un ULN2803 dovrebbe accendere il LED e attirare il solenoide, ma entrambi restano spenti. Cosa non va?

## hint:uln2803-ground

Il chip tira le sue uscite verso il basso. Dove va quella corrente?

## explain:uln2803-ground

Il piedino 9, la massa del chip, non è collegato a −. Ogni interruttore di uscita finisce a quel piedino, quindi niente può assorbire corrente.

## question:uln2003-led-backwards

Un array ULN2003 dovrebbe accendere questo LED rosso, ma il LED resta spento. Cosa non va?

## hint:uln2003-led-backwards

Guarda i piedini del LED. In che verso scorre la corrente attraverso di esso?

## explain:uln2003-led-backwards

Il LED è al contrario. Il suo piedino lungo (l’anodo) deve guardare verso il lato + e quello corto verso l’uscita del chip.
