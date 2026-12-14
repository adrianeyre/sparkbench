## title

Scegli un cicalino passivo

## summary

Un cicalino passivo non ha una melodia sua. Un timer 555 gli dà un segnale, ed esso suona a quell'altezza.

## complete

Il tuo cicalino suona una nota. Il 555 accende e spegne la sua uscita centinaia di volte al secondo. Un cicalino passivo segue quel segnale, quindi la nota è quella che decide il timer. Un cicalino magnetico e un mini cicalino piezo funzionano allo stesso modo, con un suono e una corrente diversi.

## step:add-capacitor

Il timer 555 e i suoi due resistori sono pronti. Aggiungi un **condensatore ceramico** dai pin 2 e 6 del timer alla linea −. I suoi 100 nF vanno benissimo.

## step:add-buzzer

Aggiungi un **cicalino passivo** dall'uscita del timer (pin 3) alla linea −. Vanno bene anche un **cicalino magnetico** o un **mini cicalino piezo**. Premi **Avvia**.

## hint:needs-capacitor

Trascina un **condensatore ceramico** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:capacitor-not-on-timer

Un piedino del condensatore deve condividere una colonna con il Filo dei pin 2 e 6. L'altro piedino va alla linea −.

## hint:needs-buzzer

Trascina un **cicalino passivo** dal cassetto **Parti**.

## hint:buzzer-not-on-output

Il piedino + del cicalino deve condividere una colonna con il pin 3 del timer.

## hint:buzzer-not-to-minus

Il piedino − del cicalino deve andare alla linea −.

## hint:keep-running

Lascia il circuito in funzione ancora un po'.

## hint:no-sound

Il cicalino non riceve mai una tensione alta. Controlla il condensatore, e che il cicalino sia sul pin 3.

## hint:stuck-on

La tensione del cicalino non scende mai. Il timer non commuta. Controlla il condensatore.

## deeper:passive-or-active

Un cicalino passivo è solo una bobina o un cristallo che si muove quando cambia la tensione. L'altezza del suono viene dal segnale, quindi un solo cicalino può suonare molte note. Un cicalino attivo ha un suo oscillatore e suona sempre una sola nota. Uno passivo costa meno da fare, e ha bisogno di una sorgente di segnale come un 555 o il tone() di una scheda.
