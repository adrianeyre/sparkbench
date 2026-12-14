## title

Stega genom toner

## summary

En stegsekvenserare spelar nästa av åtta toner vid varje tick från en klocka. En långsam 555 gör tickarna.

## complete

Sekvenseraren spelar en ny ton vid varje tick. Varje stigande flank på CLK flyttar den ett steg, och efter åtta börjar den om. 555:an bestämmer tempot: en långsammare klocka spelar en långsammare melodi. Ändra **Mönster** för att höra en basgång.

## step:add-sequencer

En 555-klocka är klar och tickar ungefär fyra gånger i sekunden. Lägg till en **stegsekvenserare**. Dess VCC-ben går till den röda kabeln och dess GND-ben till den svarta kabeln. Dess CLK-ben går till 555:ans utgång, ben 3.

## step:run-it

Tryck på **Kör**. Varje tick spelar nästa ton. Markera sedan sekvenseraren och sätt **Mönster** till Basgång.

## tip:run-it

Tryck på **Kör**, markera sedan sekvenseraren och sätt **Mönster** till Basgång.

## hint:needs-sequencer

Dra en **stegsekvenserare** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:sequencer-power

Sekvenserarens VCC-ben måste dela kolumn med den röda kabeln.

## hint:sequencer-ground

Sekvenserarens GND-ben måste dela kolumn med den svarta kabeln.

## hint:clock-not-on-output

CLK-benet måste dela kolumn med 555:ans utgång, ben 3.

## hint:needs-bassline

Markera sekvenseraren och sätt **Mönster** till Basgång.

## hint:keep-running

Låt Kretsen gå lite längre.

## hint:no-sound

Klockan går aldrig hög. Kontrollera att sekvenserarens CLK-ben sitter på ben 3.

## hint:stuck-on

Klockan går aldrig låg. Låt Kretsen gå lite längre.

## deeper:tempo-from-the-clock

555-klockan går på ungefär

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Så sekvenseraren spelar ungefär fyra toner i sekunden. Använd en mindre kondensator för en snabbare melodi.
