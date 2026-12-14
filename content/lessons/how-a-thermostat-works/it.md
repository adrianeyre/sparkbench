## title

Come funziona un termostato

## summary

Un termostato spegne una stufa quando fa abbastanza caldo, e la riaccende quando si raffredda.

## overview

Una stufa da sola diventa sempre più calda. Un **termostato** lo impedisce. È un interruttore che sente la temperatura.

Dentro c'è una **lamina bimetallica**: due metalli incollati insieme. Con il calore un metallo si allunga più dell'altro, quindi la lamina si piega. Quando si piega abbastanza, separa i contatti e la stufa si spegne. Quando si raffredda, torna dritta e i contatti si richiudono.

Così la stufa si accende e si spegne, e la temperatura resta vicina alla **temperatura impostata**.

## components

- **Rete elettrica**: 230 V in corrente alternata, con fase marrone e neutro blu.
- **Termostato**: impostato a 60 °C. Sta sulla resistenza, quindi ne sente la temperatura.
- **Resistenza riscaldante**: 1000 W. Da sola arriverebbe a 100 °C.

## circuit

Premi **Avvia** e seleziona la resistenza riscaldante. Guarda la sua temperatura salire.

Vicino a 60 °C il termostato si apre con un clic e la resistenza si raffredda un po'. Poi si richiude e la resistenza si riscalda. Seleziona il termostato per vedere i suoi contatti.

Porta la sua **Temperatura impostata** a 40 °C. Ora la resistenza si assesta vicino a 40 °C.

## maths

La resistenza si scalda in fretta all'inizio, poi più piano. Lasciata accesa arriverebbe a {{ heater.maxTemperature : °C }}. Dopo un tempo t è a:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ è il suo **tempo di riscaldamento**, {{ heater.warmUpTime : s }}. Il termostato si apre alla temperatura impostata più metà del differenziale, e si chiude a quella meno metà del differenziale:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

La distanza tra i due punti di scatto si chiama **differenziale**, o isteresi. Senza, i contatti vibrerebbero molte volte al secondo proprio alla temperatura impostata, e si consumerebbero. Un differenziale più grande dà meno clic ma più oscillazione di temperatura. I termostati d'ambiente usano circa 0,5 °C; quello di un forno anche 10 °C.
