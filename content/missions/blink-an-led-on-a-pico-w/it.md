## title

Far lampeggiare un LED su un Pico W

## summary

Una scheda stile Pico W ha il Wi-Fi, e il suo piccolo LED è collegato al chip Wi-Fi. Collega un secondo LED al pin GP15 e guarda i due darsi il cambio.

## complete

I due LED si alternano. Il Programma sul Pico W imposta il suo LED e il pin GP15 in modo opposto ogni mezzo secondo. Il LED integrato non ha un numero di pin: è sul chip Wi-Fi, quindi MicroPython lo chiama Pin("LED"). Il tuo LED ha bisogno di un resistore, perché un pin non può limitare da solo la propria corrente.

## step:add-led

La **scheda stile Pico W** è sul **Banco** con il suo Programma caricato. Selezionala e leggi il Programma. Aggiungi un **resistore** dal pin **GP15** al piedino lungo (l'anodo) di un **LED**. Metti il piedino corto del LED nella colonna del pin **GND** della scheda. Premi **Suggerimento** per vedere dove vanno.

## step:run

Premi **Avvia**. Guarda il tuo LED e quello piccolo sulla scheda. Si alternano.

## tip:run

Premi **Avvia** e guarda i due LED alternarsi.

## hint:needs-led

Trascina un **LED** dal cassetto **Parti**.

## hint:needs-resistor

Trascina un **resistore** dal cassetto **Parti**.

## hint:led-not-wired

Il resistore e il LED devono formare un unico percorso dal pin **GP15** della scheda al suo pin **GND**. Il piedino lungo del LED (l'anodo) deve essere rivolto verso il resistore.

## hint:led-dark

Premi **Avvia** e aspetta un secondo. Il LED si accende mentre la scheda tiene GP15 alto.

## deeper:why-resistor

Un pin della scheda dà 3,3 V. Un LED rosso fa cadere circa 2 V, quindi il resistore prende il resto:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

È abbastanza luminoso e sicuro. Un pin non può dare molto più di 12 mA, quindi il resistore protegge anche la scheda.
