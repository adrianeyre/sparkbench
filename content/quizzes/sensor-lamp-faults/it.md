## title

Guasti nelle lampade a sensore

## summary

Ogni sensore accende un LED a riposo. Un errore l’ha fermato. Trova l’errore in ogni circuito.

## question:ldr-lamp-backwards

La GL5516 lascia passare corrente con la luce della stanza, ma il LED resta spento. Cosa c’è che non va?

## hint:ldr-lamp-backwards

Controlla da che parte è rivolto il LED.

## explain:ldr-lamp-backwards

Il LED è al contrario, quindi blocca la corrente.

## question:ldr-lamp-huge-resistor

Il LED è troppo debole per essere visto. Quale parte ha il valore sbagliato?

## hint:ldr-lamp-huge-resistor

Leggi il valore della resistenza.

## explain:ldr-lamp-huge-resistor

La resistenza è 10 MΩ, molto troppo grande. Circa 330 Ω fanno accendere il LED con la LDR alla luce della stanza.

## question:ntc-loose

Il LED resta spento. Quale parte è nel posto sbagliato?

## hint:ntc-loose

Controlla entrambi i piedini del termistore.

## explain:ntc-loose

Un piedino del termistore è in una riga a sé, quindi l’anello è interrotto.

## question:heat-led-backwards

Il modulo interruttore termico tiene OUT basso in una stanza fresca, quindi il LED dovrebbe accendersi. Resta spento. Cosa c’è che non va?

## hint:heat-led-backwards

Controlla da che parte è rivolto il LED.

## explain:heat-led-backwards

Il LED è al contrario, quindi blocca la corrente.

## question:gas-ground-loose

In aria pulita il modulo sensore di gas tiene OUT basso, quindi il LED dovrebbe accendersi. Resta spento. Cosa c’è che non va?

## hint:gas-ground-loose

Controlla il pin GND del modulo.

## explain:gas-ground-loose

Il pin GND del modulo è in una riga a sé. OUT non ha un percorso verso massa, quindi nessuna corrente passa nel LED.

## question:water-out-loose

Con le piastre asciutte il modulo sensore d'acqua tiene OUT basso, quindi il LED dovrebbe accendersi. Resta spento. Cosa c’è che non va?

## hint:water-out-loose

Segui il pin OUT del modulo fino al LED.

## explain:water-out-loose

Il pin OUT del modulo è in una riga a sé. Non è unito a nulla, quindi nessuna corrente raggiunge il LED.
