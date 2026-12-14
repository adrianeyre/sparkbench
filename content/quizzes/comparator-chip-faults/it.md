## title

Guasti nei chip comparatori

## summary

Ogni comparatore dovrebbe portare la sua uscita a livello basso e accendere il LED. Trova cosa glielo impedisce.

## question:lm2903-unpowered

Il LED resta spento. Quale filo è nel posto sbagliato?

## hint:lm2903-unpowered

Un chip ha bisogno di alimentazione sul suo piedino di alimentazione. Seguilo fino al binario +.

## explain:lm2903-unpowered

Il filo verso il piedino di alimentazione dell’LM2903 è una colonna più in là. Senza alimentazione, non può portare la sua uscita a livello basso.

## question:lm2903-led-backwards

L’LM2903 porta l’uscita a livello basso, ma il LED resta spento. Cosa non va?

## hint:lm2903-led-backwards

In che verso dovrebbe guardare il LED, tra + e l’uscita?

## explain:lm2903-led-backwards

Il LED è al contrario, quindi blocca la corrente verso l’uscita.

## question:lm2901-reference

Il LED resta spento. Quale resistore ha il valore sbagliato?

## hint:lm2901-reference

L’ingresso + deve stare sotto l’ingresso −. Quale resistore fissa l’ingresso +?

## explain:lm2901-reference

Il resistore in basso sull’ingresso + è da 47 kΩ, non da 4,7 kΩ. Questo alza l’ingresso + sopra l’ingresso −, quindi l’uscita dell’LM2901 resta spenta.

## question:lm2901-unpowered

Il LED resta spento. Quale filo è nel posto sbagliato?

## hint:lm2901-unpowered

Il piedino 3 del chip è la sua alimentazione.

## explain:lm2901-unpowered

Il filo verso il piedino 3 è una colonna più in là, quindi l’LM2901 non ha alimentazione.
