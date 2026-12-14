## title

Tell vannstrøm

## summary

Det lille hjulet i en vannstrømsensor lager en puls for hver omdreining. Et kort teller pulsene for å finne strømmen.

## complete

Strømmåleren din fungerer. Vann spinner et hjul i YF-S201, og en sensor inni lager én puls for hver omdreining. Kortet teller pulsene med et avbrudd på pinne 2. Det blir 7,5 pulser i sekundet for hver liter i minuttet, så kortet deler for å skrive ut strømmen.

## step:add-led

**Vannstrømsensoren (YF-S201)** ligger allerede på Benken, koblet til kortet: OUT til **D2**. Legg til en rød **LED** og en 220 Ω-motstand for å vise at vann renner. Motstanden går fra pinne **D13** på kortet til det lange benet på LED-en. Det korte benet går ved den svarte ledningen.

## step:turn-on-the-tap

Trykk på **Kjør** og åpne **Seriemonitor**. Velg sensoren og skru opp **Vannstrøm** til 6 L/min. Kortet skriver ut strømmen, og LED-en lyser mens vann renner.

## tip:turn-on-the-tap

Trykk på **Kjør**, velg så sensoren og skru opp **Vannstrøm**.

## hint:needs-led

Dra en **LED** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:out-not-on-d2

OUT-ledningen fra sensoren må nå pinne **D2** på kortet. Den er allerede koblet: ikke flytt den.

## hint:led-not-on-d13

Motstanden og LED-en må danne en kjede fra pinne **D13** på kortet til den svarte ledningen. Det lange benet på LED-en vender mot motstanden.

## hint:no-flow

Kortet har ikke telt 6 L/min ennå. Trykk på **Kjør** og vent noen sekunder.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:tap-closed

LED-en er mørk. Velg sensoren og skru opp **Vannstrøm** mens kretsen går.

## deeper:hall-wheel

En magnet sitter på hjulet inni sensoren. En Hall-brikke kjenner den passere én gang for hver omdreining og lager en puls. Å telle pulser er en jobb for et avbrudd: kortet stopper et øyeblikk det holder på med, for å legge til en.
