## title

Gå gjennom toner trinn for trinn

## summary

En stegsekvenser spiller den neste av åtte toner på hvert tikk fra en klokke. En langsom 555 lager tikkene.

## complete

Sekvenseren spiller en ny tone på hvert tikk. Hver stigende kant på CLK flytter den ett steg, og etter åtte begynner den på nytt. 555-en bestemmer tempoet: en tregere klokke spiller en tregere melodi. Endre **Mønster** for å høre en basslinje.

## step:add-sequencer

En 555-klokke er klar og tikker omtrent fire ganger i sekundet. Legg til en **stegsekvenser**. VCC-benet går til den røde ledningen og GND-benet til den svarte ledningen. CLK-benet går til utgangen på 555-en, pinne 3.

## step:run-it

Trykk på **Kjør**. Hvert tikk spiller den neste tonen. Velg så sekvenseren og sett **Mønster** til Basslinje.

## tip:run-it

Trykk på **Kjør**, velg så sekvenseren og sett **Mønster** til Basslinje.

## hint:needs-sequencer

Dra en **stegsekvenser** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:sequencer-power

VCC-benet på sekvenseren må dele kolonne med den røde ledningen.

## hint:sequencer-ground

GND-benet på sekvenseren må dele kolonne med den svarte ledningen.

## hint:clock-not-on-output

CLK-benet må dele kolonne med utgangen på 555-en, pinne 3.

## hint:needs-bassline

Velg sekvenseren og sett **Mønster** til Basslinje.

## hint:keep-running

La Kretsen gå litt lenger.

## hint:no-sound

Klokken går aldri høy. Sjekk at CLK-benet på sekvenseren sitter på pinne 3.

## hint:stuck-on

Klokken går aldri lav. La Kretsen gå litt lenger.

## deeper:tempo-from-the-clock

555-klokken går på omtrent

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Så sekvenseren spiller omtrent fire toner i sekundet. Bruk en mindre kondensator for en raskere melodi.
