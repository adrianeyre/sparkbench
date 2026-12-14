## title

Il tostapane che fa saltare il pane

## summary

Un distacco spegne il tostapane una volta, quando il pane è pronto, e resta spento.

## overview

Un tostapane non tiene caldo il tuo pane. Lo scalda una volta, poi si ferma e lo fa saltare.

Quindi il suo interruttore è un **distacco**, non un normale termostato. Si apre una volta quando fa abbastanza caldo, poi resta aperto. Non si richiude quando il tostapane si raffredda. Per la fetta successiva devi riabbassare la leva.

I bollitori funzionano allo stesso modo. Il vapore colpisce un disco bimetallico, che scatta e spegne il bollitore.

## components

- **Rete elettrica**: 230 V in corrente alternata.
- **Termostato**: la sua **Funzione** è impostata su **Stacca una volta**, a 150 °C.
- **Resistenza riscaldante**: 1000 W. Da sola arriverebbe a 250 °C.

## circuit

Premi **Avvia** e seleziona la resistenza riscaldante. Si scalda in fretta.

A 150 °C il distacco si apre. La resistenza comincia a raffreddarsi e il distacco resta aperto, anche quando è di nuovo fredda. Seleziona il termostato per vedere i suoi contatti.

Premi di nuovo **Avvia** per la fetta successiva.

## maths

Lasciata accesa, la resistenza arriverebbe a {{ heater.maxTemperature : °C }}. Stacca a {{ thermostat.setTemperature : °C }}. Il tempo che ci vuole è:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Con un tempo di riscaldamento τ di {{ heater.warmUpTime : s }}, sono circa {{ heater.warmUpTime * 0.83 : s }}. Alza la temperatura impostata per un pane più tostato.

## deeper:real-toasters

Molti tostapane veri usano un timer, non un termostato. Un piccolo condensatore si carica attraverso una resistenza; quando raggiunge una certa tensione, un elettromagnete lascia la leva e il pane salta. La manopola della doratura cambia la resistenza, e quindi il tempo. I vecchi tostapane usavano una lamina bimetallica scaldata da una sua piccola resistenza.
