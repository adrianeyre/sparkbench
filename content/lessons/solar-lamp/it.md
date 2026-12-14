## title

Una lampada solare

## summary

Un pannello solare trasforma la luce del sole in elettricità. Un inverter la trasforma in corrente di rete per una lampada.

## overview

Un **pannello solare** è fatto di tante **celle solari**. Ogni cella trasforma la luce in una piccola tensione continua, circa mezzo volt. Sessanta in fila danno circa 30 V.

Una lampada di rete ha bisogno di corrente alternata, non continua. Un **inverter** trasforma la continua in corrente alternata di rete.

In pieno sole il pannello dà tanta potenza e la lampada si accende. Ma quando il sole tramonta, il pannello non dà niente e la lampada si spegne. È il limite dell'energia solare.

## components

- **Pannello solare**: 100 W in pieno sole.
- **Inverter**: entra continua, esce corrente alternata di rete. Gli servono almeno 21,6 V per partire.
- **Lampada**: 25 W.

## circuit

Premi **Avvia**. In pieno sole l'inverter parte e la lampada si accende.

Seleziona il pannello solare e abbassa la sua **Luce del sole** a 0, come se arrivasse la notte. La tensione del pannello scende, l'inverter si ferma e la lampada si spegne.

## maths

La potenza del pannello è la sua tensione per la sua corrente:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

L'inverter perde un po' di potenza in calore, quindi il pannello deve dare più di quanto usa la lampada.

## deeper:garden-lights

Una luce solare da giardino risolve il problema della notte con una batteria. Di giorno il suo piccolo pannello carica la batteria. Quando un sensore di luce vede che è buio, un piccolo circuito accende un LED, che va con la batteria tutta la notte. I LED usano solo qualche centesimo di watt, quindi basta un pannello minuscolo.
