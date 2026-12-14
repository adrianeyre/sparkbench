<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AD8232-hjärtmonitorn** är ett litet rött kort som mäter hjärtats elektriska signal, ett EKG (elektrokardiogram). Tre klisterelektroder på huden, kopplade till dess 3,5 mm-uttag, fångar upp några tusendels volt; AD8232-chipet förstärker och filtrerar dem till en kurva på sitt OUTPUT-stift.

Kurvan visar formen på varje slag: en liten P-våg, den höga, spetsiga R-toppen och en rundad T-våg. Läs OUTPUT med analogRead några hundra gånger i sekunden, eller titta på den i Serial Plotter. LO+ och LO− går höga när en elektrod lossnar, så att ett Program kan skilja en lös elektrod från en platt linje. Att dra SDN låg får den att sova. Den går på 3,3 V.

Den är bara till för att lära sig, inte för medicinskt bruk.
