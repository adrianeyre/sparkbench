## title

Contare i giri di un motore

## summary

Un TB6612FNG fa girare un piccolo motoriduttore N20. Il suo encoder manda impulsi, così la scheda può contare i giri e conoscere la velocità.

## complete

L'N20 gira e la scheda conta gli impulsi del suo encoder. Tre impulsi fanno un giro del motore, e 300 fanno un giro dell'albero, a causa del riduttore 100 a 1. La scheda trasforma il conteggio in giri al minuto. Contare i giri è il modo in cui un robot sa quanta strada ha fatto.

## step:add-driver

Aggiungi un **driver TB6612FNG**. I suoi pin AIN1, AIN2, PWMA e STBY vanno ai pin 7, 8, 5 e 9 della scheda. Il suo pin VM va vicino al filo rosso, il suo VCC al 5V della scheda e i suoi pin GND vicino al filo nero.

## step:add-motor

Aggiungi un **motoriduttore N20 con encoder**. I suoi due pin del motore vanno ad AO1 e AO2 del driver. Il suo pin encoder C1 va al pin 2 della scheda. Il suo GND va vicino al filo nero e l'alimentazione dell'encoder al 5V della scheda. Premi **Avvia**: il motore gira e il Monitor seriale mostra i suoi giri al minuto.

## hint:needs-driver

Trascina un **driver TB6612FNG** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:ain1-not-on-pin

L'AIN1 del driver deve condividere una colonna con il pin 7 della scheda.

## hint:pwma-not-on-pin

Il PWMA del driver deve condividere una colonna con il pin 5 della scheda.

## hint:stby-not-on-pin

Lo STBY del driver deve condividere una colonna con il pin 9 della scheda.

## hint:vm-not-to-plus

Il VM del driver deve condividere una colonna con il filo rosso.

## hint:gnd-not-to-minus

Il GND del driver deve condividere una colonna con il filo nero.

## hint:needs-motor

Trascina un **motoriduttore N20 con encoder** dal cassetto **Parti**.

## hint:motor-not-on-ao1

L'M1 del motore deve condividere una colonna con l'AO1 del driver.

## hint:encoder-not-on-pin

Il C1 dell'encoder deve condividere una colonna con il pin 2 della scheda.

## hint:motor-current

Il motore non riceve ancora la corrente giusta.

## hint:motor-still

Il motore non gira. Controlla che STBY sia collegato: il driver dorme finché STBY non va alto.

## deeper:standby-pin

Il TB6612FNG ha un pin di standby. Tenuto basso, spegne entrambi i motori per risparmiare energia. Il Programma alza STBY per svegliare il driver, quindi un filo STBY mancante ferma il motore.

## deeper:why-an-encoder

Un motore senza encoder funziona, ma nessuno sa quanto ha girato. L'encoder fa un impulso per ogni parte di giro. Conta gli impulsi e sai i giri. Due canali dell'encoder ti dicono anche in che verso ha girato.
