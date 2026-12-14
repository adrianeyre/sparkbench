## title

Les av en joystick

## summary

En tommel-joystick er to potensiometre og en knapp. Et kort leser av hvor spaken står.

## complete

Kortet leste spaken din. I hvile ligger hver akse nær midten, rundt 512. Skjøvet helt til den ene enden leser den rundt 1023. Spaken er to potensiometre, ett for venstre og høyre og ett for opp og ned. Å trykke spaken inn er en knapp.

## step:add-stick

Et **mikrokontroller**-kort med en rød og en grønn LED sitter på brettet. Legg til en **joystick**. Koble pinnene VRx og VRy til pinne A0 og A1 på kortet, og pinne SW til pinne 2. Koble pinne **+5V** til pinne 5V på kortet, og pinne GND til den svarte ledningen.

## step:press-stick

Trykk på **Kjør** og åpne **Seriemonitor**. Kortet skriver ut X og Y, begge nær 512. Velg joysticken og bruk **Trykk og hold**. Kortet legger til ordet «pressed».

## tip:press-stick

Trykk på **Kjør**. Åpne **Seriemonitor**. Trykk spaken inn.

## hint:needs-stick

Dra en **joystick** fra skuffen **Deler** over på benken.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:vrx-not-on-a0

VRx på joysticken må kobles til pinne A0 på kortet.

## hint:vry-not-on-a1

VRy på joysticken må kobles til pinne A1 på kortet.

## hint:sw-not-on-pin

SW på joysticken må kobles til pinne 2 på kortet.

## hint:vcc-not-on-5v

Pinne +5V på joysticken må kobles til pinne 5V på kortet.

## hint:gnd-not-to-minus

Pinne GND på joysticken må kobles til den svarte ledningen.

## hint:press-not-seen

Kortet har ikke sett trykket. Trykk på **Kjør**, velg deretter joysticken og bruk **Trykk og hold**. Sjekk de fem ledningene.

## deeper:two-pots

Hver akse er et 10 kΩ-potensiometer med spaken på sleiden. I midtstilling ligger sleiden på halvparten av forsyningsspenningen, så kortet leser rundt 512 av 1023. Skyv spaken én vei, og spenningen stiger. Skyv den den andre veien, og den faller.
