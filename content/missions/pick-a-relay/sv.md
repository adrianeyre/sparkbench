## title

Välj ett relä

## summary

Ett relä är en brytare som styrs av en magnet. Dess spole behöver rätt spänning: 3, 5, 12 eller 24 V.

## complete

Spolen klickade över reläet, och kontakterna tände lysdioden. Ett relä på 3 V, 5 V, 12 V eller 24 V fungerar, men vart och ett behöver en matning som passar dess spole. Spolen och kontakterna är inte förbundna, så en liten krets kan slå av och på en annan.

## step:add-relay

En grön lysdiod med ett 1 kΩ-motstånd sitter på kortet. Lägg till ett **relä**. Dess **C1**-stift går vid den röda kabeln och dess **C2**-stift vid den svarta kabeln. Dess **COM**-stift går vid den röda kabeln, och dess **NO**-stift till motståndet. Använd **12 V-reläet**, eller något annat: **3 V**, **5 V** eller **24 V**.

## step:match-coil

Välj **Likströmskälla** och ställ in dess **Spänning** så att den passar reläets spole: 12 V för 12 V-reläet. Tryck på **Kör**. Reläet klickar över och lysdioden tänds.

## tip:match-coil

Välj **Likströmskälla** och ställ in dess **Spänning** så att den passar reläets spole. Tryck på **Kör**.

## hint:needs-relay

Dra ett relä från lådan **Delar** till kortet.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:coil1-not-to-plus

Reläets C1-stift måste dela kolumn med den röda kabeln.

## hint:coil2-not-to-minus

Reläets C2-stift måste dela kolumn med den svarta kabeln.

## hint:com-not-to-plus

Reläets COM-stift måste dela kolumn med den röda kabeln.

## hint:no-not-to-lamp

Reläets NO-stift måste dela kolumn med motståndets fria ben.

## hint:coil-current

Spolens ström är inte rätt än.

## hint:coil-weak

Nästan ingen ström går genom spolen. Sitter spolen över den röda och den svarta kabeln?

## hint:lamp-current

Lysdiodens ström är inte rätt än.

## hint:lamp-dark

Lysdioden är mörk, så reläet har inte klickat över. Ställ in spänningen på **Likströmskälla** så att den passar reläets spole.

## deeper:coil-voltages

Ett relä har en spole som fungerar som ett motstånd. En 5 V-relespole är ungefär 70 Ω, så den tar ungefär 70 mA vid 5 V. En 12 V-spole är ungefär 400 Ω och tar 30 mA. En 24 V-spole är ungefär 1600 Ω och tar 15 mA. Ett relä behöver ungefär tre fjärdedelar av spolspänningen för att dra, och släpper vid ungefär en tiondel.
