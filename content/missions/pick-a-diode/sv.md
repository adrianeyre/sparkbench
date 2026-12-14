## title

Välj en diod

## summary

Många dioder släpper igenom ström åt ett håll. Sätt en framför en lysdiod och se vad det kostar.

## complete

Dioden lät lysdioden tändas och använde lite av batteriets spänning. Kiseldioder som 1N4004, 1N4007 och 1N914 tar ungefär 0,7 V. Schottkydioder och germaniumdioden tar mindre. Om batteriet satt åt fel håll skulle vilken som helst av dem blockera det.

## step:add-diode

Ett 470 Ω-motstånd och en lysdiod sitter på kortet. Lägg till en **diod** från den röda kabeln till motståndet, med randen vänd mot motståndet. En **1N4007** är en bra början. En **1N4004**, **1N914**, **UF4007**, **Schottkydiod** eller **germaniumdiod** går också bra.

## step:light-led

Lägg till **lysdioden** efter motståndet, med det långa benet vid motståndet och det korta benet till −. Tryck på **Kör**. Lysdioden tänds, och dioden använder lite av spänningen.

## hint:needs-diode

Dra en diod från lådan **Delar** till kortet. Vilken sort som helst duger.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:diode-not-in-place

Dioden måste peka från + mot motståndet: dess rand (katoden) vid motståndet.

## hint:needs-led

Dra en lysdiod från lådan **Delar** till kortet.

## hint:led-not-in-place

Dioden, motståndet och lysdioden måste bilda en enda slinga: +, diod, motstånd, lysdiod, −.

## hint:led-current

Lysdiodens ström stämmer inte än.

## hint:led-dark

Lysdioden är mörk. Kontrollera att dioden och lysdioden sitter åt rätt håll.

## hint:diode-drop

Diodens spänning är inte den vi väntar oss.

## hint:diode-backwards

Dioden leder inte. Dess rand (katoden) måste vara vänd mot motståndet, bort från batteriet.

## hint:diode-too-much

Dioden använder alldeles för mycket spänning. Sitter den åt rätt håll?

## deeper:diode-families

En likriktardiod av kisel (1N4004, 1N4007) tar ungefär 0,7 V och är gjord för effekt. En liten signaldiod (1N914) tar ungefär lika mycket, men växlar snabbare. En snabb diod (UF4007) växlar ännu snabbare. En Schottkydiod (1N5822, BAT85) slösar bara ungefär 0,2 till 0,4 V, så den passar låga spänningar. En germaniumdiod tar ungefär 0,3 V. Alla blockerar ström åt fel håll.
