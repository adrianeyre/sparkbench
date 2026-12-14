## title

Vælg en melodichip

## summary

En melodichip gemmer en melodi og spiller den helt af sig selv. UM66 spiller Jingle Bells, og UM3481 spiller Ode til glæden.

## complete

Din chip spiller sin melodi. Den gemmer sangen indeni og sender hver tone til piezoen som et hurtigt til-og-fra-signal. Begge chips skal kun bruge tre ben, så de passer i et musikkort. De kører på 3 V: mere end omkring 4,5 V ville ødelægge dem.

## step:add-chip

Batteriet giver 3 V, som en knapcelle i et kort. Tilføj en **melodichip**. **Melodi-IC (UM3481)** spiller Ode til glæden. **Melodi-IC (UM66)** går også. Dens VDD-ben går til + og dens VSS-ben går til −.

## step:add-piezo

Tilføj en **piezoskive** fra chippens OUT-ben til −skinnen. Tryk på **Kør** og slå lyden til.

## hint:needs-chip

Træk en **melodi-IC** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:chip-power

Chippens VDD-ben skal gå til +skinnen.

## hint:chip-ground

Chippens VSS-ben skal gå til −skinnen.

## hint:needs-piezo

Træk en **piezoskive** fra skuffen **Dele**.

## hint:piezo-not-on-out

Piezoens +ben skal dele kolonne med chippens OUT-ben.

## hint:keep-running

Lad kredsløbet køre lidt længere.

## hint:no-sound

Piezoen får intet signal. Tjek chippens ben og piezoens +ben.

## hint:stuck-on

Piezoens spænding falder aldrig. Tjek, at dens −ben går til −skinnen.

## deeper:same-chip-new-tune

De to chips er det samme design med en forskellig melodi brændt ind. UM3481 spiller lidt hurtigere, med omkring 180 slag i minuttet. Hver tager omkring 0,1 mA, så en knapcelle kan drive dem i dagevis.
