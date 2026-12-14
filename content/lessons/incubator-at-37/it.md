## title

Un'incubatrice a 37 °C

## summary

Le uova devono stare a 37 °C per schiudersi. Un termostato tiene lì una piccola resistenza.

## overview

Una gallina cova le uova per tenerle a circa 37 °C. Un'**incubatrice** fa lo stesso lavoro con una resistenza e un termostato.

La resistenza è piccola: solo 100 W. Da sola scalderebbe la scatola a 60 °C, troppo. Il termostato la spegne appena sopra 37 °C e la riaccende appena sotto.

Anche il differenziale del termostato è piccolo, 1 °C, quindi le uova restano entro un grado da 37 °C.

## components

- **Rete elettrica**: 230 V in corrente alternata.
- **Termostato**: impostato a 37 °C, con un differenziale di 1 °C.
- **Resistenza riscaldante**: 100 W. Si scalda in fretta, poi il termostato la tiene lì.

## circuit

Premi **Avvia** e seleziona la resistenza riscaldante. Si scalda fino a 37 °C e poi resta lì vicino.

Seleziona il termostato e guarda i suoi contatti aprirsi e chiudersi. Ogni volta che si aprono, la resistenza si raffredda un po'. Ogni volta che si chiudono, si riscalda.

Aumenta il **Differenziale** del termostato. La temperatura oscilla di più, ma scatta meno spesso.

## maths

Il termostato tiene la resistenza tra:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

La resistenza è da {{ heater.power : W }}. È accesa solo per parte di ogni ciclo, quindi la sua potenza media è minore.

## deeper:duty-cycle

La parte di tempo in cui la resistenza è accesa si chiama ciclo di lavoro. Vicino a 37 °C si scalda verso 60 °C ma si raffredda verso 20 °C, quindi è accesa circa 17 parti su 40: più o meno il 40 % del tempo. La potenza media è allora di circa 40 W. Le incubatrici migliori usano un regolatore proporzionale che regola la potenza in modo continuo invece di scattare.
