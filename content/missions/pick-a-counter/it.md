## title

Scegli un contatore binario

## summary

Un contatore binario conta i battiti di un clock e mostra il conteggio su quattro LED.

## complete

Il contatore ha aggiunto uno a ogni battito. I quattro LED mostrano il conteggio in binario, 1, 2, 4 e 8. Il 74HC393, il 74HCT393 e il 74LS393 contano tutti allo stesso modo.

## step:add-chip

Un timer 555 crea un clock lento, circa due battiti al secondo. Aggiungi un chip **contatore binario** sopra lo spazio centrale, accanto. Va bene uno qualsiasi: un 74HC393, un 74HCT393 o un 74LS393.

## step:add-leds

Aggiungi i quattro **LED**, ognuno con il suo **resistore** da 330 Ω, dalle quattro uscite del contatore al lato −. Premi **Avvia**. Il LED verde, il bit più basso, lampeggia a ogni battito. Gli altri lampeggiano più lentamente.

## hint:needs-chip

Trascina il chip contatore dal cassetto **Parti** nello spazio centrale.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-leds

Trascina quattro LED dal cassetto **Parti**.

## hint:keep-running

Lascialo in funzione per qualche secondo per vedere i LED lampeggiare.

## hint:never-on

Un LED non si è ancora acceso. Controlla in che verso è messo ogni LED.

## hint:never-off

Un LED resta acceso. Controlla che ognuno sia unito alla sua uscita del contatore.

## deeper:binary

Ogni uscita cambia a metà della velocità di quella prima. Leggi i LED come 1, 2, 4 e 8 e lo schema conta da 0 a 15, poi ricomincia.
