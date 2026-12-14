## title

Slå på stora laster

## summary

En liten signal styr ett relä, och releet slår på en separat last.

## overview

En pin eller en knapp kan bara ge lite ström. En lampa, en motor eller ett element behöver mycket mer. Därför använder vi en **strömbrytare som en annan krets styr**.

Det finns två huvudsätt.

- En **transistor** har inga rörliga delar. Den är snabb och liten. Men den släpper bara igenom ström åt ett håll, och den har ett litet spänningsfall.
- Ett **relä** är en spole som drar en metallkontakt. Det har en riktig brytare inuti. Det håller lasten skild från signalen. Det är långsammare, och det klickar.

Här slår en transistor på relässpolen. Reläets kontakter slår sedan på lamporna. Det visar hur båda idéerna fungerar ihop.

## components

- **Likspänningskälla**: 5 V.
- **Tryckknapp**: den lilla signalen.
- **Basmotstånd**: 4,7 kΩ.
- **NPN-transistor**: slår på relässpolen.
- **Relä**: spolen drar över en kontakt. COM är mittkontakten. NC är sluten i vila. NO sluts när spolen är på.
- **Frigångsdiod**: över spolen, för att fånga stöten.
- **Två lysdioder**: röd på NC och grön på NO. Varje har ett motstånd på 330 Ω.

## circuit

Tryck på **Kör**. Releet är i vila, så det röda ljuset är tänt.

Håll knappen nedtryckt. Transistorn slås på, spolen får ström och kontakten växlar. Rött slocknar och grönt tänds.

Släpp. Releet faller tillbaka och rött kommer tillbaka. Du kanske ser dioden fånga stöten.

## maths

Knappen behöver bara bära basströmmen:

$$ I_B = (V − 0.7) / R_B $$

Det är ungefär {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Spolen tar mycket mer, ungefär 70 mA. Transistorn täcker skillnaden.

Reläets kontakter klarar upp till 10 A. Ett litet tryck slår alltså på en last som är många gånger större än knappen själv skulle klara. Lastkretsen har också sin egen väg, skild från spolen.

## deeper:thyristor

En **tyristor** är en brytare som låser sig. En liten puls slår på den, och den förblir på tills strömmen upphör. Den används för stora laster, till exempel dimmers för elnätet. Den här simulatorn har ingen tyristor än, så här gör ett relä eller en transistor jobbet.
