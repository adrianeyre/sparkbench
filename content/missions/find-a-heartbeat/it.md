## title

Trova un battito

## summary

Un MAX30102 manda luce nella punta di un dito e osserva come si attenua a ogni battito. Una scheda conta i battiti.

## complete

Il tuo cardiofrequenzimetro funziona. Il sangue assorbe più luce ogni volta che il cuore lo spinge nel tuo dito. Il MAX30102 invia le letture della luce alla scheda tramite I2C. La scheda trova gli avvallamenti, misura il tempo tra l’uno e l’altro e stampa i battiti al minuto.

## step:add-sensor

Aggiungi un **sensore di battito cardiaco MAX30102**. Il suo VIN va al pin **5V** della scheda e il suo GND vicino al filo nero. Il suo SDA va a **A4** e il suo SCL a **A5**.

## step:put-a-finger-on

Premi **Avvia** e apri il **Monitor seriale**. Seleziona il sensore e attiva **Dito sul sensore**. Dopo alcuni battiti la scheda stampa i battiti al minuto.

## tip:put-a-finger-on

Premi **Avvia**, poi seleziona il sensore e attiva **Dito sul sensore**.

## hint:needs-sensor

Trascina un **sensore di battito cardiaco MAX30102** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:vin-not-to-5v

Il VIN del sensore deve stare nella stessa colonna del pin **5V** della scheda.

## hint:gnd-not-to-minus

Il GND del sensore deve stare nella stessa colonna del filo nero.

## hint:sda-not-on-a4

L’SDA del sensore deve stare nella stessa colonna del pin **A4** della scheda.

## hint:scl-not-on-a5

L’SCL del sensore deve stare nella stessa colonna del pin **A5** della scheda.

## hint:no-beats

La scheda non ha ancora trovato un battito. Premi **Avvia**, attiva **Dito sul sensore** e aspetta qualche secondo.

## deeper:red-and-infrared

Il MAX30102 ha un LED rosso e un LED a infrarossi. Il sangue che trasporta ossigeno li assorbe in modo diverso. Confrontando le due letture si può vedere quanto ossigeno trasporta il sangue. Questa Missione conta solo i battiti con la luce a infrarossi.
