## title

Due lampeggiatori su un 556

## summary

Un 556 contiene due timer 555. Due chip possono fare questo lavoro, e ogni metà fa lampeggiare il proprio LED.

## complete

Entrambe le metà lampeggiano. Condividono l’alimentazione, ma ognuna ha i propri resistori e il proprio condensatore, quindi ognuna tiene il proprio tempo. Un 556 o un ICM7556 potrebbe fare questo lavoro.

## step:add-chip

Due set di resistori sono pronti, uno per ogni timer. Aggiungi un **doppio timer**. Un **556** è un buon inizio. Va bene anche un **ICM7556**. Il pin 14 va al filo rosso e il pin 7 al filo nero. Anche i pin 4 e 10 vanno al filo rosso. Il timer uno usa i pin 1, 2, 5 e 6. Il timer due usa i pin 8, 9, 12 e 13.

## step:add-capacitors

Aggiungi due **condensatori**, uno in fondo a ciascun resistore lungo, al filo nero. Ogni piedino + sta vicino al suo resistore. Selezionali uno per uno e imposta la loro **Capacità** a 22 µF. Aggiungi anche i due **LED**, da ciascun resistore da 470 Ω al filo nero. Premi **Avvia** e guarda entrambi lampeggiare.

## hint:needs-chip

Trascina un doppio timer dal cassetto **Parti**. Un 556 è una buona scelta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:no-power

Il pin 14 deve condividere una colonna con il filo rosso.

## hint:no-ground

Il pin 7 deve condividere una colonna con il filo nero.

## hint:first-timer-wrong

Il pin 1, il pin di scarica del primo timer, deve condividere una colonna con il resistore da 1 kΩ.

## hint:needs-two-capacitors

Aggiungi due condensatori, uno per ogni timer.

## hint:needs-two-leds

Aggiungi due LED, uno per ogni timer.

## hint:first-cap-plus

Il piedino + di un condensatore deve unirsi all’estremità del resistore da 22 kΩ, al pin di soglia del primo timer (pin 2).

## hint:second-cap-plus

Il piedino + di un condensatore deve unirsi all’estremità del resistore da 47 kΩ, al pin di soglia del secondo timer (pin 12).

## hint:keep-running

Lascialo in funzione per qualche secondo così puoi vedere i LED lampeggiare.

## hint:never-on

Il LED non si è acceso. Controlla che il suo piedino lungo sia vicino al resistore.

## hint:never-off

Il LED resta acceso. Controlla che i condensatori siano impostati a 22 µF.

## deeper:two-halves

Un 556 è fatto di due timer 555 in un solo chip, con alimentazione condivisa. Il primo ha un resistore da 22 kΩ, quindi lampeggia circa il doppio più veloce del secondo, che ha un resistore da 47 kΩ. L’ICM7556 è la versione CMOS a basso consumo, con gli stessi piedini.
