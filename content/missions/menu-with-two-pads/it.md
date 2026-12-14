## title

Un menu con due tastierini

## summary

Un interruttore a 5 vie usa un pin per ogni via. Un tastierino AD mette cinque pulsanti su un solo pin analogico.

## complete

La scheda ha nominato ogni pulsante che hai premuto. L’interruttore a 5 vie ha richiesto cinque pin e un filo comune. Il tastierino AD ha richiesto un solo pin: ogni pulsante crea la sua tensione, e la scheda li distingue dalla lettura.

## step:add-ad

C’è già una scheda con **microcontrollore** e un LED giallo. Aggiungi un **Tastierino AD**. Collega il suo pin OUT al pin A0 della scheda, il suo pin **+** al pin 5V e il suo pin GND al filo nero. Premi **Avvia**, seleziona il tastierino e premi **Pulsante 3**.

## step:add-nav

Aggiungi un **Interruttore di navigazione a 5 vie**. Collega il suo pin COM al filo nero. Collega i suoi pin UP, DWN, LFT, RHT e MID ai pin 2, 3, 4, 5 e 6 della scheda. Premi **Avvia**, seleziona l’interruttore e usa **Spingi su**.

## hint:needs-ad

Trascina un **Tastierino AD** dal cassetto **Parti** sul banco.

## hint:out-not-on-a0

Il pin OUT del tastierino deve unirsi al pin A0 della scheda.

## hint:vcc-not-on-5v

Il pin + del tastierino deve unirsi al pin 5V della scheda.

## hint:ad-gnd-not-to-minus

Il pin GND del tastierino deve unirsi al filo nero.

## hint:button-not-seen

La scheda non ha visto “Button 3”. Premi **Avvia**, poi seleziona il tastierino e premi **Pulsante 3**.

## hint:needs-nav

Trascina un **Interruttore di navigazione a 5 vie** dal cassetto **Parti** sul banco.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:com-not-to-minus

Il pin COM dell’interruttore deve unirsi al filo nero.

## hint:up-not-on-pin

Il pin UP dell’interruttore deve unirsi al pin 2 della scheda.

## hint:mid-not-on-pin

Il pin MID dell’interruttore deve unirsi al pin 6 della scheda.

## hint:up-not-seen

La scheda non ha visto “Up”. Premi **Avvia**, poi seleziona l’interruttore e usa **Spingi su**.

## deeper:ladder-of-voltages

Dentro il tastierino AD c’è una serie di resistori tra l’alimentazione e il pin OUT. Ogni pulsante preleva dalla serie in un punto diverso, così ognuno crea la sua tensione. Un solo pin analogico può distinguere cinque pulsanti. Il prezzo è che due pulsanti premuti insieme danno una lettura confusa.
