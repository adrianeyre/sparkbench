## title

Individua una linea nera con un TCRT5000

## summary

Un TCRT5000 manda luce infrarossa verso il suolo e osserva ciò che rimbalza indietro. Una linea nera ne rimanda meno.

## complete

Il tuo rilevatore di linea funziona. Il TCRT5000 ha un LED a infrarossi e un fototransistor affiancati. Il suolo bianco rimanda molta luce, quindi il fototransistor conduce e il LED resta spento. Una linea nera ne rimanda poca, il fototransistor smette di condurre, e il transistor NPN accende il LED.

## step:add-sensor

Aggiungi un **sensore a riflessione TCRT5000**. Il suo piedino A va al resistore da 220 Ω e il suo piedino K vicino al filo nero. Il suo piedino C va al resistore di pull-up da 10 kΩ e il suo piedino E vicino al filo nero. Premi **Avvia**. Il suolo è bianco, quindi il LED resta spento.

## step:cross-the-line

Seleziona il sensore e fai scorrere **Superficie sotto** giù fino a 5, quasi nero. Rimbalza poca luce e il LED si accende.

## tip:cross-the-line

Seleziona il sensore, poi fai scorrere **Superficie sotto** verso il basso mentre il Circuito è in funzione.

## hint:needs-sensor

Trascina un **sensore a riflessione TCRT5000** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:k-not-to-minus

Il piedino K del sensore deve condividere una colonna con il filo nero.

## hint:e-not-to-minus

Il piedino E del sensore deve condividere una colonna con il filo nero.

## hint:sensor-not-in-loop

I piedini del sensore devono incontrare i resistori: A va al resistore da 220 Ω e C a quello da 10 kΩ.

## hint:led-dark

Il LED è acceso, ma il suolo è bianco. Controlla i piedini del sensore.

## hint:led-lit-early

Il LED è acceso, ma il suolo è bianco. Controlla i piedini del sensore.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:surface-still-white

Il LED è ancora spento. Seleziona il sensore e fai scorrere **Superficie sotto** verso il nero.

## deeper:distance-matters

Il sensore funziona meglio a circa 2 o 3 mm dalla superficie. Se lo sollevi più in alto, torna meno luce, anche da carta bianca. Ecco perché i robot seguilinea fissano i sensori in basso, appena sopra il suolo.
