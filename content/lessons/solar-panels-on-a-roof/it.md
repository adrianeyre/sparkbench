## title

Pannelli solari sul tetto

## summary

Un pannello sul tetto alimenta un inverter, che fa andare le lampade di una casa. Il pannello deve dare più potenza di quella che usano.

## overview

I pannelli solari su un tetto guardano il sole. Ognuno dà fino a circa 300 W in pieno sole. Un **inverter** trasforma la loro continua in corrente alternata di rete per la casa.

L'inverter non è perfetto. Perde un po' di potenza in calore e ne usa un po' per funzionare. Quindi i pannelli devono dare più di quanto usano le lampade e il resto.

Se il sole va dietro una nuvola, i pannelli danno meno. Le case vere sono collegate anche alla rete, che copre la differenza.

## components

- **Pannello solare**: 300 W in pieno sole.
- **Inverter**: rendimento di circa il 90 %, e usa 10 W per sé.
- **Due lampade**: una da 100 W in cucina e una da 60 W nel corridoio.

## circuit

Premi **Avvia**. Le due lampade si accendono. Seleziona il pannello solare per vedere la sua tensione e la sua corrente.

Abbassa piano la sua **Luce del sole**. All'inizio le lampade restano accese. Quando il pannello non riesce più a dare abbastanza potenza, la sua tensione scende e l'inverter si ferma.

## maths

Le lampade usano {{ kitchen.wattage + hall.wattage : W }}. L'inverter aggiunge 10 W e rende il 90 %, quindi il pannello deve dare:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Il simulatore misura {{ P(panel) }} dal pannello.

## deeper:mppt

Un pannello dà la sua potenza massima a una sola tensione, circa 31 V qui: il suo punto di massima potenza. I veri inverter solari spostano di continuo la tensione d'ingresso per trovare quel punto mentre la luce cambia. Si chiama inseguimento del punto di massima potenza, o MPPT. Sul tetto i pannelli sono spesso collegati in stringhe di dieci o più, quindi l'inverter vede diverse centinaia di volt.
