## title

Motorbrytare med effekttransistor

## summary

En NPN-effekttransistor kan bära den ström en motor behöver. Använd en för att köra en motor.

## complete

Din motor går. En liten ström genom basmotståndet låter en mycket större ström flyta genom motorn. En TIP31C, en TIP41C, en MJE3055 eller en BD139 skulle alla klara det här jobbet. Dioden fångar stöten som motorn ger när den stannar.

## step:add-transistor

Lägg till en **NPN-effekttransistor**. En **TIP31C** är en bra början. En **TIP41C**, **MJE3055** eller **BD139** går också bra. Emittern (E) går till den svarta kabeln. Basen (B) går vid 470 Ω-motståndet. Kollektorn (C) går vid motorns nedre ben.

## step:add-button

Lägg till en **tryckknapp** från den röda kabeln till 470 Ω-motståndet. Tryck på **Kör** och håll den med **Tryck och håll**. Motorn snurrar.

## hint:needs-transistor

Dra en NPN-effekttransistor från lådan **Delar**. En TIP31C är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:emitter-not-to-minus

Emittern (E) måste dela kolumn med den svarta kabeln, så att den ansluts till −.

## hint:base-not-to-resistor

Basen (B, det mittersta benet) måste dela kolumn med 470 Ω-motståndet.

## hint:collector-not-to-motor

Kollektorn (C) måste dela kolumn med motorns nedre ben.

## hint:needs-button

Dra en tryckknapp från lådan **Delar**.

## hint:motor-current

Motorströmmen är inte rätt än.

## hint:motor-off

Motorn går inte. Håll knappen med **Tryck och håll**. Kontrollera att knappen förbinder den röda kabeln med 470 Ω-motståndet.

## deeper:tab

Effekttransistorer har en metallflik. Den för bort värme. En motor kan dra en ampere eller mer, och en liten TO-92-transistor skulle brinna upp. En TIP31C bär 3 A, en TIP41C 6 A och en MJE3055 10 A.
