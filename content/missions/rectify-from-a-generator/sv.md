## title

Likrikta och jämna ut

## summary

En funktionsgenerator svänger åt båda hållen. En likriktarbrygga och en kondensator gör om det till en jämn spänning.

## complete

Bryggan fick generatorns svängning att flyta åt ett håll, och kondensatorn fyllde luckorna mellan pucklarna. Bara en liten rippel är kvar, så lysdioden lyser jämnt.

## step:add-bridge

Strömkällan är en **funktionsgenerator**. Dess spänning svänger + och − 50 gånger per sekund. Lägg till en **likriktarbrygga**. Dess två **~**-ben går till den röda och den svarta kabeln. Dess **+**-ben går till motståndet.

## step:add-led

Lägg till **lysdioden** från motståndet till bryggans **−**-ben, långt ben vid motståndet. Tryck på **Kör**. Den tänds, men den flimrar lite, 100 gånger per sekund.

## step:add-capacitor

Lägg till en **elektrolytkondensator** över bryggans **+**- och **−**-ben. Dess långa ben, märkt **+**, går till bryggans **+**-ben. Sätt dess **Kapacitans** till 470 µF. Tryck på **Kör**. Spänningen håller sig nu uppe mellan pucklarna.

## hint:needs-generator

Strömkällan ska vara en funktionsgenerator. Låt den vara som den är.

## hint:needs-bridge

Dra en likriktarbrygga från lådan **Delar** till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:ac-not-joined

De två benen märkta ~ tar den svängande spänningen: ett till den röda kabeln, ett till den svarta kabeln.

## hint:dc-not-to-resistor

Bryggans +-ben måste dela kolumn med motståndet.

## hint:led-not-in-place

Lysdioden går från motståndet till bryggans −-ben: långt ben vid motståndet.

## hint:keep-running

Låt **Kör** gå en stund.

## hint:led-dark

Lysdioden förblir mörk. Sitter den åt rätt håll?

## hint:needs-capacitor

Dra en elektrolytkondensator från lådan **Delar** till kortet.

## hint:capacitor-not-in-place

Kondensatorn går över bryggans + och − ben, med sitt +-ben vid bryggans +-ben.

## hint:not-smooth

Spänningen faller fortfarande lågt mellan pucklarna. Sitter kondensatorn på plats?

## deeper:ripple

Utan kondensatorn faller bryggans utgång till noll 100 gånger per sekund. Kondensatorn lagrar laddning vid varje topp och ger tillbaka den i luckorna. En större kondensator ger mindre rippel. En brygga förlorar ungefär 1,4 V, eftersom två dioder leder varje gång.
