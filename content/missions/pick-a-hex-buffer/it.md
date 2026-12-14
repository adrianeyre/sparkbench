## title

Scegli un buffer sestuplo

## summary

Un buffer sestuplo trasforma la tensione di un sensore di luce in un alto o un basso netti.

## complete

Il buffer ha trasformato una tensione morbida del sensore di luce in un alto o un basso decisi. Alla luce del giorno il LED è acceso. Il CD4050 e il 74HC4050 copiano entrambi l'ingresso sull'uscita, sei volte.

## step:add-chip

Un sensore di luce (**LDR**) e un resistore da 10 kΩ creano una tensione che cambia con la luce. Aggiungi un chip **buffer sestuplo** attraverso lo spazio al centro, vicino al sensore. Va bene uno dei due: un CD4050 o un 74HC4050.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** giallo dall'uscita del chip al lato −. Premi **Avvia**. C'è luce, quindi il LED si accende.

## hint:needs-gate

Trascina il chip buffer sestuplo dal cassetto **Parti** nello spazio al centro.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Controlla che il chip abbia alimentazione e che il LED sia nel verso giusto.

## deeper:buffer

Un buffer non capovolge il suo ingresso, come fa una porta NOT. Lo copia, ma con un'uscita forte e pulita. Seleziona l'LDR e abbassa il suo **Livello di luce**: quando la tensione scende sotto il livello di commutazione del buffer, il LED si spegne di scatto.
