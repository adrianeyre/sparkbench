## title

Træd gennem toner

## summary

En trinsequencer spiller den næste af otte toner på hvert tik fra et ur. Et langsomt 555 laver tikkene.

## complete

Sequenceren spiller en ny tone ved hvert tik. Hver stigende flanke på CLK flytter den ét trin, og efter otte starter den forfra. 555'eren bestemmer tempoet: et langsommere ur spiller en langsommere melodi. Skift **Mønster** for at høre en basgang.

## step:add-sequencer

Et 555-ur er klar og tikker omkring fire gange i sekundet. Tilføj en **trinsequencer**. Dens VCC-ben går til den røde ledning og dens GND-ben til den sorte ledning. Dens CLK-ben går til 555'erens udgang, ben 3.

## step:run-it

Tryk på **Kør**. Hvert tik spiller den næste tone. Vælg så sequenceren og sæt **Mønster** til Basgang.

## tip:run-it

Tryk på **Kør**, og vælg så sequenceren og sæt **Mønster** til Basgang.

## hint:needs-sequencer

Træk en **trinsequencer** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:sequencer-power

Sequencerens VCC-ben skal dele kolonne med den røde ledning.

## hint:sequencer-ground

Sequencerens GND-ben skal dele kolonne med den sorte ledning.

## hint:clock-not-on-output

CLK-benet skal dele kolonne med 555'erens udgang, ben 3.

## hint:needs-bassline

Vælg sequenceren og sæt **Mønster** til Basgang.

## hint:keep-running

Lad Kredsløbet køre lidt længere.

## hint:no-sound

Uret går aldrig højt. Tjek, at sequencerens CLK-ben sidder på ben 3.

## hint:stuck-on

Uret går aldrig lavt. Lad Kredsløbet køre lidt længere.

## deeper:tempo-from-the-clock

555-uret kører med omkring

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Så sequenceren spiller omkring fire toner i sekundet. Brug en mindre kondensator til en hurtigere melodi.
