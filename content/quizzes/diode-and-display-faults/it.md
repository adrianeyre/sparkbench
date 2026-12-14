## title

Diodi e display con guasti

## summary

Ogni circuito dovrebbe funzionare, ma una cosa non va. Trovala.

## question:guard-1n4007

Un diodo 1N4007 protegge questo LED, ma il LED resta spento. Cosa non va?

## hint:guard-1n4007

Guarda la striscia sul diodo. In che direzione dovrebbe essere rivolta?

## explain:guard-1n4007

Il 1N4007 è al contrario, quindi blocca la corrente. La striscia (il catodo) deve essere rivolta verso il LED, lontano dalla batteria.

## question:guard-bat85

Un diodo Schottky BAT85 alimenta questo LED, ma il LED resta spento. Cosa non va?

## hint:guard-bat85

Un diodo Schottky è comunque un diodo. In che direzione è rivolta la sua striscia?

## explain:guard-bat85

Il BAT85 è girato, quindi blocca la corrente. Giralo di nuovo e il LED si accende.

## question:zener-backwards

Un diodo Zener da 5,1 V dovrebbe mantenere 5,1 V per il LED, ma il LED resta spento. Cosa non va?

## hint:zener-backwards

Uno Zener mantiene la sua tensione solo quando è in inversa: striscia verso +.

## explain:zener-backwards

Lo Zener è al contrario. In diretta funziona come un normale diodo e mantiene solo 0,7 V, troppo pochi per il LED. In inversa mantiene 5,1 V.

## question:anode-common-to-minus

Il segmento a di un display ad anodo comune e un LED sono in serie, e dovrebbero brillare entrambi, ma restano spenti. Cosa non va?

## hint:anode-common-to-minus

Dove dovrebbe andare il piedino comune di un display ad anodo comune?

## explain:anode-common-to-minus

Il piedino comune è su −, ma un display ad anodo comune lo vuole su +. Allora ogni segmento si accende quando viene tirato verso − attraverso il suo resistore.

## question:rgb-common-to-minus

Il piedino rosso di un LED RGB ad anodo comune e un LED sono in serie, e dovrebbero brillare entrambi, ma restano spenti. Cosa non va?

## hint:rgb-common-to-minus

Dove dovrebbe andare il piedino comune di un LED RGB ad anodo comune?

## explain:rgb-common-to-minus

Il piedino comune è su −, ma un LED ad anodo comune lo vuole su +. Con entrambe le estremità su −, non può scorrere corrente.

## question:bar-loose

Un segmento di una barra di LED e un LED sono in serie, e dovrebbero brillare entrambi, ma restano spenti. Cosa non va?

## hint:bar-loose

Controlla che ogni piedino del segmento acceso condivida una colonna con un Filo.

## explain:bar-loose

Il piedino del catodo del segmento è in una colonna a parte. Niente lo collega al LED, quindi non può scorrere corrente attraverso il segmento.

## question:bridge-ac-open

Un ponte raddrizzatore dovrebbe accendere il LED, ma il LED resta spento. Cosa non va?

## hint:bridge-ac-open

Guarda i due piedini ~ del ponte.

## explain:bridge-ac-open

Un piedino ~ del ponte non è collegato all’alimentazione. Il ponte ha bisogno di entrambi i piedini ~ collegati, altrimenti non può scorrere corrente attraverso di esso.
