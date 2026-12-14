## title

Blinka en lysdiod på en Pico W

## summary

Ett kort i Pico W-stil har Wi-Fi, och dess egen lilla lysdiod sitter på Wi-Fi-chippet. Koppla en andra lysdiod till pin GP15 och se de två turas om.

## complete

De två lysdioderna turas om. Programmet på Pico W sätter sin egen lysdiod och pin GP15 motsatt var halv sekund. Den inbyggda lysdioden har inget pinnummer: den sitter på Wi-Fi-chippet, så MicroPython kallar den Pin("LED"). Din lysdiod behöver ett motstånd, för en pin kan inte begränsa sin egen ström.

## step:add-led

**Kortet i Pico W-stil** ligger på **Arbetsbänk** med sitt Program laddat. Markera det och läs Programmet. Lägg till ett **motstånd** från pin **GP15** till det långa benet (anoden) på en **lysdiod**. Sätt lysdiodens korta ben i kolumnen med kortets **GND**-pin. Tryck på **Tips** för att se var de ska sitta.

## step:run

Tryck på **Kör**. Titta på din lysdiod och den lilla på kortet. De turas om.

## tip:run

Tryck på **Kör** och se de två lysdioderna turas om.

## hint:needs-led

Dra en **lysdiod** från lådan **Delar**.

## hint:needs-resistor

Dra ett **motstånd** från lådan **Delar**.

## hint:led-not-wired

Motståndet och lysdioden måste bilda en väg från kortets **GP15**-pin till dess **GND**-pin. Lysdiodens långa ben (anoden) måste vara vänt mot motståndet.

## hint:led-dark

Tryck på **Kör** och vänta en sekund. Lysdioden lyser medan kortet håller GP15 hög.

## deeper:why-resistor

En pin på kortet ger 3,3 V. En röd lysdiod tar ungefär 2 V, så motståndet tar resten:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Det är tillräckligt ljust och säkert. En pin kan inte ge mycket mer än 12 mA, så motståndet skyddar också kortet.
