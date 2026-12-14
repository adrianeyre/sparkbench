## title

Guasti nei chip timer

## summary

Ogni chip timer dovrebbe far lampeggiare un LED. Trova l’errore in ogni circuito.

## question:icm7555-reset

Il LED non lampeggia mai. Quale filo va al binario sbagliato?

## hint:icm7555-reset

Il piedino 4 (reset) deve essere tenuto alto perché il timer funzioni.

## explain:icm7555-reset

Il filo dal piedino 4 va al binario −. Un reset basso ferma l’ICM7555, e la sua uscita resta bassa.

## question:tlc555-no-power

Il LED non lampeggia mai. Quale filo è nel posto sbagliato?

## hint:tlc555-no-power

Il piedino 8 è l’alimentazione del chip. Segui il suo filo.

## explain:tlc555-no-power

Il filo verso il piedino 8 è una colonna più in là, quindi il TLC555 non ha alimentazione.

## question:lmc555-led-backwards

L’LMC555 funziona, ma il LED non si accende mai. Cosa non va?

## hint:lmc555-led-backwards

Controlla in che verso è rivolto il LED.

## explain:lmc555-led-backwards

Il LED è al contrario, quindi blocca la corrente dall’uscita.

## question:icm7556-second-reset

Il LED verde lampeggia, ma quello rosso mai. Quale filo va al binario sbagliato?

## hint:icm7556-second-reset

Ogni timer ha il suo piedino di reset: 4 e 10.

## explain:icm7556-second-reset

Il piedino 10 è collegato a −, quindi il secondo timer dell’ICM7556 è tenuto in reset. Il primo timer funziona ancora.

## question:icm7556-no-power

Nessuno dei due LED lampeggia. Quale filo è nel posto sbagliato?

## hint:icm7556-no-power

Il piedino 14 è l’alimentazione del chip.

## explain:icm7556-no-power

Il filo verso il piedino 14 è una colonna più in là, quindi nessuno dei due timer ha alimentazione.
