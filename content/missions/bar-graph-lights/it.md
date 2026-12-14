## title

Accendi una barra a LED

## summary

Una barra a LED è fatta da dieci LED in un unico contenitore. Accendine alcuni per costruire un indicatore di livello.

## complete

Quattro dei dieci segmenti si accendono come un indicatore al 40%. Ogni segmento è un LED a sé, con la sua resistenza. Un microcontrollore o una catena di comparatori può accenderne più o meno quando un segnale sale.

## step:add-bar

Aggiungi la **barra a LED** attraverso il centro della basetta. Collega tutte e dieci le gambe del lato **−** (piedini da 11 a 20) al filo nero. Sono i catodi. Per ora non si accende niente.

## step:light-two

Aggiungi due **resistori** dal filo rosso alle gambe dei segmenti **1** e **2** (piedini 1 e 2). Premi **Avvia**. Si accendono due segmenti.

## step:light-four

Aggiungi altri due **resistori** per i segmenti **3** e **4**. Premi **Avvia**. Si accendono quattro segmenti, come un indicatore al 40%.

## hint:needs-bar

Trascina la barra a LED dal cassetto **Parti** sulla basetta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:cathode-not-to-minus

Collega le gambe dei catodi sul lato − (piedini da 11 a 20) al filo nero.

## hint:needs-resistors

Ti servono due resistori. Trascinali dal cassetto **Parti**.

## hint:one-not-joined

Un resistore deve stare nella stessa colonna della gamba del segmento 1.

## hint:two-not-joined

Un resistore deve stare nella stessa colonna della gamba del segmento 2.

## hint:segment-current

I segmenti non ricevono ancora una corrente sicura.

## hint:dark

Non passa corrente. Ogni resistore collega + a una gamba di segmento?

## hint:needs-four

Ti servono quattro resistori in tutto.

## hint:three-not-joined

Un resistore deve stare nella stessa colonna della gamba del segmento 3.

## hint:four-not-joined

Un resistore deve stare nella stessa colonna della gamba del segmento 4.

## hint:more-current

I nuovi segmenti non ricevono una corrente sicura.

## hint:more-dark

Un nuovo segmento è spento. Ogni resistore collega + alla sua gamba?

## deeper:ten-leds

Il segmento n ha l’anodo sul piedino n e il catodo sul piedino 21 − n, quindi i piedini formano un anello. Ogni segmento è un LED separato, quindi ognuno ha bisogno della sua resistenza. 5 V meno circa 2 V lascia 3 V, e 3 V ÷ 220 Ω fa circa 14 mA per segmento.
