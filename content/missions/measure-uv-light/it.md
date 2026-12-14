## title

Misurare la luce UV

## summary

Un VEML6070 misura la luce ultravioletta, quella che scotta la pelle. Una scheda la legge tramite I2C.

## complete

Il tuo misuratore UV funziona. Il VEML6070 manda un numero alla scheda tramite I2C. Più grande è l’indice UV, più grande è il numero. Il modulo non ha resistori di pull-up propri, quindi due resistori da 4,7 kΩ tengono SDA e SCL alti.

## step:add-uv

Aggiungi un **Sensore UV (VEML6070)**. Il suo VIN va al piedino **5V** della scheda e il suo GND vicino al filo nero. Il suo SDA va a **A4** e il suo SCL a **A5**, vicino ai due resistori da 4,7 kΩ.

## step:read-uv

Premi **Avvia** e apri il **Monitor seriale**. La scheda stampa il livello di luce UV. Poi seleziona il sensore e alza l’**Indice UV** a 11. Il livello sale.

## tip:read-uv

Premi **Avvia**, poi seleziona il sensore e alza l’**Indice UV**.

## hint:needs-uv

Trascina un **Sensore UV (VEML6070)** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:vin-not-to-5v

Il VIN del sensore deve stare nella stessa colonna del piedino **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del sensore deve stare nella stessa colonna del filo nero.

## hint:sda-not-on-a4

L’SDA del sensore deve stare nella stessa colonna del piedino **A4** della scheda.

## hint:scl-not-on-a5

L’SCL del sensore deve stare nella stessa colonna del piedino **A5** della scheda.

## hint:no-reading

La scheda non ha stampato nessuna lettura UV. Premi **Avvia** e controlla i fili del sensore.

## hint:uv-not-raised

Il livello non è salito. Seleziona il sensore e alza l’**Indice UV** a 11 mentre il circuito è in funzione.

## deeper:uv-index

L’indice UV va da 0 a 11 o più. Fino a 2 è basso. Da 3 a 5 è moderato: metti la crema solare. Da 8 a 10 è molto alto. Il sensore vede solo la luce UV, quindi una finestra che blocca gli UV gli nasconde il sole.
