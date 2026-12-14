## title

Invia la lettura di una manopola da un ESP32-S3

## summary

Una scheda stile ESP32-S3 può collegarsi al Wi-Fi. Collega una manopola al pin IO4 e la scheda invia la sua lettura a un server finto.

## complete

La tua scheda si è collegata al Wi-Fi finto e ha inviato la lettura della manopola. La manopola è un partitore di tensione: il suo piedino centrale dà una tensione tra 0 V e 3,3 V, e l'ADC della scheda la trasforma in un numero. Il LED RGB sulla scheda diventa verde quando un POST va a buon fine. Niente esce dal tuo browser.

## step:add-knob

La **scheda stile ESP32-S3** è sul banco con il suo programma caricato. Aggiungi un **potenziometro** (una manopola). Un piedino esterno va al pin **3V3** della scheda e l'altro al suo pin **GND**. Il suo piedino centrale va al pin **IO4**. Premi **Suggerimento** per vedere dove.

## step:run

Premi **Avvia** e apri il **Monitor di rete**. Aspetta qualche secondo. Ogni POST porta la lettura della manopola.

## tip:run

Premi **Avvia**, poi apri il **Monitor di rete** e aspetta qualche secondo.

## hint:needs-knob

Trascina un **potenziometro** dal cassetto **Parti**.

## hint:knob-not-on-io4

Il piedino centrale della manopola deve condividere una colonna con il pin **IO4** della scheda.

## hint:knob-not-on-3v3

Un piedino esterno della manopola deve condividere una colonna con il pin **3V3** della scheda.

## hint:knob-not-on-gnd

L'altro piedino esterno deve condividere una colonna con il pin **GND** della scheda.

## hint:no-post

Premi **Avvia** e aspetta qualche secondo. La scheda deve prima collegarsi al Wi-Fi.

## deeper:adc-reading

L'ESP32-S3 ha un ADC a 12 bit, quindi legge da 0 a 4095. Con la manopola a metà, IO4 è a circa 1,65 V, quindi la lettura è circa la metà di 4095. Gira la manopola e il POST successivo mostra un numero nuovo.
