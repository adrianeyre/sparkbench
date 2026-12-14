## title

Fyrstegs op-förstärkarmätare

## summary

En fyrdubbel op-förstärkare jämför en ratt med fyra steg på en motståndsstege och tänder fler LED när ratten går upp.

## complete

Din mätare fungerar. Varje op-förstärkare ställer en fråga: är ratten över mitt steg? Ratten står på 4,5 V, över de två första stegen, så två LED lyser. Vrid ratten uppåt så kommer fler till. En LM324 eller en TL074 kan göra det här jobbet.

## step:add-op-amp

En ratt och en stege av fem 10 kΩ-motstånd är klara. Lägg till en **fyrdubbel op-förstärkare**. En **LM324** är en bra början. En **TL074** går också bra. Ben 4 går till den röda kabeln och ben 11 till den svarta kabeln. Dess fyra +-ingångar (ben 3, 5, 10 och 12) går alla vid rattens mittben. Dess fyra −-ingångar går till stegens fyra steg.

## step:add-leds

Lägg till fyra **LED**, en från varje 1 kΩ-motstånd till den svarta kabeln. Varje långt ben vetter mot sitt motstånd. Tryck på **Kör**. Ratten står på 4,5 V, så de två första LED lyser. Markera ratten och skjut **Rattens läge** uppåt för att tända fler.

## hint:needs-op-amp

Dra en fyrdubbel op-förstärkare från lådan **Delar**. En LM324 är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:no-power

Ben 4 måste dela kolumn med den röda kabeln. Ben 11 måste dela kolumn med den svarta kabeln.

## hint:input-not-on-knob

Ben 3, +-ingången på den första op-förstärkaren, måste dela kolumn med rattens mittben.

## hint:step-wrong

Ben 2 ska sitta på stegens första steg, ungefär 1,8 V. Kontrollera att op-förstärkaren sitter i rätt kolumner.

## hint:needs-four-leds

Lägg till fyra LED, en för varje op-förstärkarutgång.

## hint:first-step-low

Den första utgången ska vara hög. Kontrollera att ratten står på 4,5 V, över det första steget.

## hint:second-step-low

Den andra utgången ska vara hög. Kontrollera att ratten står på 4,5 V, över det andra steget.

## hint:third-step-high

Den tredje utgången ska vara låg. Dess steg ligger på 5,4 V, över ratten. Kontrollera att **Rattens läge** står i mitten.

## deeper:four-in-one

En fyrdubbel op-förstärkare är fyra op-förstärkare i en krets, som delar samma två matningsben. Här har ingen av dem återkoppling, så var och en är en komparator. Deras utgångar går höga när ratten är över deras steg. Stegen delar 9 V i steg om 1,8 V, så stegen ligger på 1,8, 3,6, 5,4 och 7,2 V.
