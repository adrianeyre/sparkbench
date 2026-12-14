## title

Passa da una nota all’altra

## summary

Uno step sequencer suona la successiva di otto note a ogni tick di un clock. Un 555 lento produce i tick.

## complete

Il sequencer suona una nota nuova a ogni tick. Ogni fronte di salita su CLK lo fa avanzare di un passo, e dopo otto ricomincia. Il 555 imposta la velocità: un clock più lento suona una melodia più lenta. Cambia lo **Schema** per sentire una linea di basso.

## step:add-sequencer

Un clock 555 è pronto e fa tick circa quattro volte al secondo. Aggiungi uno **step sequencer**. Il suo piedino VCC va al filo rosso e il suo piedino GND al filo nero. Il suo piedino CLK va all’uscita del 555, pin 3.

## step:run-it

Premi **Avvia**. Ogni tick suona la nota successiva. Poi seleziona il sequencer e imposta lo **Schema** su Linea di basso.

## tip:run-it

Premi **Avvia**, poi seleziona il sequencer e imposta lo **Schema** su Linea di basso.

## hint:needs-sequencer

Trascina uno **step sequencer** dal cassetto **Parti**.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:sequencer-power

Il piedino VCC del sequencer deve condividere una colonna con il filo rosso.

## hint:sequencer-ground

Il piedino GND del sequencer deve condividere una colonna con il filo nero.

## hint:clock-not-on-output

Il piedino CLK deve condividere una colonna con l’uscita del 555, pin 3.

## hint:needs-bassline

Seleziona il sequencer e imposta lo **Schema** su Linea di basso.

## hint:keep-running

Lascia il Circuito in funzione ancora un po’.

## hint:no-sound

Il clock non va mai alto. Controlla che il piedino CLK del sequencer sia sul pin 3.

## hint:stuck-on

Il clock non va mai basso. Lascia il Circuito in funzione ancora un po’.

## deeper:tempo-from-the-clock

Il clock 555 funziona a circa

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Quindi il sequencer suona circa quattro note al secondo. Usa un condensatore più piccolo per una melodia più veloce.
