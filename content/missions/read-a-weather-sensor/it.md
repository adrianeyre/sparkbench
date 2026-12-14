## title

Leggere un sensore meteo

## summary

Un DHT11 o DHT22 misura temperatura e umidità e le invia a una scheda su un solo filo.

## complete

Il tuo sensore meteo funziona. Il DHT manda alla scheda una breve raffica di impulsi sul suo filo DATA, che contiene temperatura e umidità. La scheda le stampa ogni due secondi. Quando la temperatura supera 28 °C, il programma accende il LED. Un DHT22 è più preciso di un DHT11.

## step:add-sensor

Aggiungi un sensore **DHT22**. Un **DHT11** fa lo stesso lavoro. Il suo VCC va al piedino **5V** della scheda e il suo GND vicino al filo nero. Il suo DATA va al piedino **D2** della scheda.

## step:warm-the-air

Premi **Avvia** e apri il **Monitor seriale**. La scheda stampa la temperatura e l’umidità. Seleziona il sensore e alza la **Temperatura** a 30 °C. Il LED si accende.

## tip:warm-the-air

Premi **Avvia**, poi seleziona il sensore e alza la **Temperatura**.

## hint:needs-sensor

Trascina un **DHT22** o un **DHT11** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:vcc-not-to-5v

Il VCC del sensore deve stare nella stessa colonna del piedino **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del sensore deve stare nella stessa colonna del filo nero.

## hint:data-not-on-d2

Il DATA del sensore deve stare nella stessa colonna del piedino **D2** della scheda.

## hint:no-reading

La scheda non ha stampato nessuna lettura. Premi **Avvia**, aspetta qualche secondo e controlla i tre fili.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:air-still-cool

Il LED è spento. Seleziona il sensore e alza la **Temperatura** sopra 28 °C mentre il circuito è in funzione.

## deeper:dht11-or-dht22

Il DHT11 dà gradi interi, da 0 a 50 °C, e umidità dal 20 al 90 %. Il DHT22 dà decimi di grado, da −40 a 80 °C, e umidità dallo 0 al 100 %. Entrambi hanno bisogno di due secondi tra una lettura e l’altra. I loro programmi usano la stessa libreria, ma tu le dici quale hai.
