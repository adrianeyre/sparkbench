## title

Misura un LED con un INA219

## summary

Un INA219 si mette sul percorso dell’alimentazione e riferisce tensione, corrente e potenza a una scheda. Misura un LED con lui.

## complete

Il tuo misuratore di potenza funziona. Tutta la corrente del LED scorre attraverso un minuscolo resistore di shunt dentro l’INA219. Il chip misura la piccola tensione ai suoi capi e calcola la corrente. Comunica alla scheda volt, milliampere e milliwatt tramite I2C.

## step:add-meter

Aggiungi un **sensore di corrente e tensione INA219**. Il suo VCC va al pin **5V** della scheda e il suo GND vicino al filo nero. Il suo SDA va ad **A4** e il suo SCL ad **A5**. Il suo VIN+ va vicino al filo rosso e il suo VIN− al resistore, così la corrente del LED scorre attraverso di lui.

## step:read-power

Premi **Avvia** e apri il **Monitor seriale**. La scheda stampa i volt, i milliampere e i milliwatt. Il LED assorbe circa 20 mA.

## tip:read-power

Premi **Avvia** e apri il **Monitor seriale**.

## hint:needs-meter

Trascina un **sensore di corrente e tensione INA219** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vcc-not-to-5v

Il VCC del misuratore deve condividere una colonna con il pin **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del misuratore deve condividere una colonna con il filo nero.

## hint:sda-not-on-a4

L’SDA del misuratore deve condividere una colonna con il pin **A4** della scheda.

## hint:scl-not-on-a5

L’SCL del misuratore deve condividere una colonna con il pin **A5** della scheda.

## hint:vinp-not-to-plus

Il VIN+ del misuratore deve condividere una colonna con il filo rosso.

## hint:vinm-not-to-load

Il VIN− del misuratore deve condividere una colonna con il resistore da 330 Ω.

## hint:no-reading

La scheda non ha stampato nessuna lettura. Premi **Avvia** e controlla i fili del misuratore.

## hint:led-lit

La corrente del LED non è ancora giusta.

## hint:led-not-fed

Nessuna corrente arriva al LED. Il misuratore deve stare tra il filo rosso e il resistore.

## deeper:shunt-resistor

L’INA219 ha un resistore di shunt da 0,1 Ω. 20 mA attraverso 0,1 Ω fanno cadere solo 2 mV. L’amplificatore del chip è abbastanza sensibile da leggerlo, e invia la risposta come numero tramite I2C. Poiché il misuratore sta sul percorso dell’alimentazione, deve sopportare tutta la corrente del carico.
