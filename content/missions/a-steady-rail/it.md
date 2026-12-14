## title

Una linea stabile

## summary

Un regolatore trasforma una tensione alta e ballerina in una più bassa e stabile. Costruisci una linea partendo da un alimentatore da 18 V.

## complete

Il regolatore ha abbassato 18 V a una tensione più bassa e stabile, e il LED si è acceso con quella. Un 7805 dà 5 V, un 7812 dà 12 V e un AMS1117 dà 3,3 V. La tensione in più si trasforma in calore dentro il regolatore. I due condensatori livellano le increspature.

## step:add-regulator

L'alimentatore dà 18 V. Aggiungi un **regolatore**. Va bene uno qualsiasi, come il **7805**, il **7812** o l'**AMS1117**. Collega il suo piedino **IN** alla linea + e il suo piedino **GND** alla linea −. Lascia libero **OUT**.

## step:add-lamp

Aggiungi un **resistore** e un **LED rosso** dopo il piedino **OUT**. Imposta il resistore a 1 kΩ. Metti il piedino corto del LED sulla linea −. Premi **Avvia**. Il LED si accende, e l'uscita resta ben sotto i 18 V.

## step:add-capacitors

Aggiungi due **condensatori elettrolitici da 63 V** per livellare la linea. 18 V sarebbero troppi per uno piccolo da 16 V. Mettine uno tra **IN** e **GND**, e uno tra **OUT** e **GND**. I loro piedini lunghi vanno verso la tensione più alta. Imposta quello su **IN** a 100 µF e quello su **OUT** a 1 µF. Premi **Avvia**.

## hint:needs-regulator

Trascina un **regolatore** dal cassetto **Parti** sulla basetta.

## hint:input-not-wired

Il piedino **IN** del regolatore deve andare alla linea +.

## hint:ground-not-wired

Il piedino **GND** del regolatore deve andare alla linea −.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Aggiungi un **LED** dopo il piedino **OUT** del regolatore.

## hint:output-voltage

L'uscita del regolatore non è giusta. Controlla che i suoi tre piedini siano collegati.

## hint:output-low

Esce a malapena un po' di tensione. Controlla che **IN** sia sulla linea + e **GND** sulla linea −.

## hint:output-high

L'uscita è alta quanto l'alimentatore. Controlla che **OUT** sia il piedino che alimenta il LED.

## hint:led-current

La corrente del LED non è giusta. Il resistore è impostato a 1 kΩ?

## hint:led-dark

Il LED è spento. È messo nel verso giusto e collegato al piedino **OUT**?

## hint:needs-capacitors

Aggiungi due **condensatori**, uno per lato del regolatore.

## hint:cap-not-wired

Il piedino corto di ogni condensatore va alla linea −.

## deeper:wasted-heat

Un regolatore lineare brucia quello che non usa. Un 7805 su 18 V fa cadere 13 V. Con 100 mA che scorrono, sono 13 × 0,1 = 1,3 W di calore. Per questo una caduta grande spreca energia e scalda.

## deeper:dropout

Un regolatore ha bisogno che il suo ingresso sia un po' sopra la sua uscita per funzionare. Un 7805 vuole circa 7 V in ingresso. I regolatori a bassa caduta come l'LM2940, l'LP2950 e l'AMS1117 se la cavano con molto meno.
