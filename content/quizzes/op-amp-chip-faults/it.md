## title

Guasti nei chip di amplificatori operazionali

## summary

Ogni amplificatore operazionale dovrebbe accendere un LED. Trova l’unico errore in ogni circuito.

## question:tl072-unpowered

Il LED resta spento. Quale filo è nel posto sbagliato?

## hint:tl072-unpowered

Il piedino 8 del chip è la sua alimentazione. Segui il suo filo.

## explain:tl072-unpowered

Il filo verso il piedino 8 è una colonna più in là, quindi il TL072 non ha alimentazione e la sua uscita resta a 0 V.

## question:ne5532-led-backwards

L’uscita dell’NE5532 è alta, ma il LED resta spento. Cosa non va?

## hint:ne5532-led-backwards

Controlla in che verso è rivolto il LED.

## explain:ne5532-led-backwards

Il LED è al contrario, quindi blocca la corrente dall’uscita.

## question:mcp6002-ground

Il LED resta spento. Quale filo va al binario sbagliato?

## hint:mcp6002-ground

Il piedino 4 del chip deve andare a −.

## explain:mcp6002-ground

Il filo dal piedino 4 va al binario +. Entrambi i piedini di alimentazione sono a +, quindi l’MCP6002 non ha alimentazione.

## question:lm2904-reference

L’LM2904 non accende mai il LED. Quale parte ha l’impostazione sbagliata?

## hint:lm2904-reference

L’ingresso − deve restare sotto l’ingresso +, che sta a circa 4,1 V.

## explain:lm2904-reference

La manopola è girata al massimo, quindi l’ingresso − sta vicino a 4,75 V. È sopra l’ingresso + a 4,1 V, quindi l’uscita resta bassa.

## question:tl071-follower-loose

Il LED dell’inseguitore TL071 resta spento. Quale parte è nel posto sbagliato?

## hint:tl071-follower-loose

Controlla che ogni gamba del resistore del LED condivida una fila con qualcosa.

## explain:tl071-follower-loose

Una gamba del resistore del LED è in una fila tutta sua, quindi l’uscita non può raggiungere il LED.
