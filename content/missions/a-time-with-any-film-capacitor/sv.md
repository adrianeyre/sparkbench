## title

En tid med vilken filmkondensator som helst

## summary

Ett motstånd och en kondensator bestämmer en tid. Vilken kondensator som helst som går att sätta i åt båda hållen duger.

## complete

Kondensatorn nådde ungefär två tredjedelar av batteriets spänning efter ungefär 0,1 s. Det är R × C = 100 kΩ × 1 µF. En polyester-, polypropen- eller MLCC-kondensator ger samma tid. Bipolära, keramiska, glimmer- och X2-kondensatorer fungerar också, om du ger dem en storlek de finns i. De kan sättas i åt båda hållen.

## step:add-resistor

Lägg till ett **motstånd** från den röda kabeln till en tom kolumn. Markera det och sätt dess **Resistans** till 100 kΩ.

## step:add-capacitor

Lägg till en **polyesterfilmkondensator** från motståndets lediga kolumn till −. Den kan sättas i åt båda hållen. En **polypropenkondensator** eller **keramisk flerskiktskondensator** går också bra. Sätt dess **Kapacitans** till 1 µF. Tryck på **Kör**. Kondensatorn fylls på ungefär en tiondels sekund.

## hint:needs-resistor

Dra ett motstånd från lådan **Delar** till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:resistor-not-fed

Ena änden av motståndet måste dela kolumn med den röda kabeln.

## hint:needs-capacitor

Dra en kondensator som kan sättas i åt båda hållen från lådan **Delar**. En polyester går bra.

## hint:capacitor-not-in-place

Kondensatorn går från motståndets lediga kolumn till −.

## hint:fill-time

Kondensatorn fylls inte på den tid vi väntar oss.

## hint:too-soon

Den fylldes för snabbt. Är **Kapacitans** 1 µF och motståndet 100 kΩ?

## hint:too-late

Den fylldes för långsamt. Är **Kapacitans** 1 µF och motståndet 100 kΩ?

## deeper:time-constant

**Tidskonstanten** är R × C = 100 000 Ω × 0,000001 F = 0,1 s. Efter en tidskonstant når en kondensator 63 % av matningen: 0,63 × 9 V ≈ 5,7 V. En filmkondensator håller sitt värde bra, så tiden är stabil.
