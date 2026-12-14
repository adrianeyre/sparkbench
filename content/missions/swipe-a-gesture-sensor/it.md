## title

Scorrere su un sensore di gesti

## summary

Un APDS-9960 vede una mano passare. Una scheda trasforma ogni passaggio in un LED acceso.

## complete

Il tuo sensore di gesti funziona. L’APDS-9960 ha quattro minuscoli sensori di luce che vedono passare una mano. La scheda gli chiede via I2C in che verso è andata la mano, stampa la risposta e accende quel LED. Funziona a 3,3 V, quindi il suo VCC si collega al piedino 3V3 della scheda.

## step:add-sensor

Aggiungi un **sensore di gesti APDS-9960**. Il suo VCC va al piedino **3V3** della scheda, **non** al piedino 5V, che potrebbe danneggiarlo. Il suo GND va vicino al filo nero, il suo SDA ad **A4** e il suo SCL ad **A5**.

## step:swipe-left

Premi **Avvia**. Seleziona il sensore e premi **Scorri a sinistra**. La scheda stampa Left e il LED giallo si accende.

## tip:swipe-left

Premi **Avvia**, poi seleziona il sensore e premi **Scorri a sinistra**.

## hint:needs-sensor

Trascina un **sensore di gesti APDS-9960** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-3v3

Il VCC del sensore deve condividere una colonna con il piedino **3V3** della scheda.

## hint:gnd-not-to-minus

Il GND del sensore deve condividere una colonna con il filo nero.

## hint:sda-not-on-a4

L’SDA del sensore deve condividere una colonna con il piedino **A4** della scheda.

## hint:scl-not-on-a5

L’SCL del sensore deve condividere una colonna con il piedino **A5** della scheda.

## hint:no-swipe

La scheda non ha visto nessun passaggio. Premi **Avvia**, poi premi **Scorri a sinistra**.

## hint:left-lit

La corrente del LED giallo non è ancora giusta.

## hint:no-swipe-seen

Il LED giallo è spento. Premi **Avvia**, seleziona il sensore e premi **Scorri a sinistra**.

## deeper:more-than-gestures

L’APDS-9960 fa quattro lavori. Legge i gesti, quanto è vicina una mano, il colore davanti a sé e la luce della stanza. Ognuno è uno stimolo separato sul componente. Questa missione usa solo i gesti.
