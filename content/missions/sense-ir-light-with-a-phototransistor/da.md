## title

Registrer IR-lys med en fototransistor

## summary

En IR-fototransistor lader strøm løbe, når infrarødt lys rammer den. Brug en til at tænde en LED, når IR-lyset bliver mørkt.

## complete

Din IR-detektor virker. Infrarødt lys på fototransistoren lader strøm passere fra dens C-ben til dens E-ben, så C forbliver lav. Afbryd det infrarøde lys, og den holder op med at lede. C stiger, og NPN-transistoren tænder LED'en.

## step:add-photo

Sæt en **IR-fototransistor** i. Dens C-ben går til den kolonne, hvor de to modstande på 10 kΩ mødes. Dens E-ben går ved den sorte ledning. Tryk på **Kør**. IR-lyset er kraftigt, så LED'en forbliver mørk.

## step:cut-the-ir

Vælg fototransistoren og træk **IR-lys** ned til 0,01 mW/cm². LED'en tænder.

## tip:cut-the-ir

Vælg fototransistoren, og træk derefter **IR-lys** ned, mens kredsløbet kører.

## hint:needs-photo

Træk en **IR-fototransistor** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:photo-not-in-loop

Der løber ingen strøm gennem fototransistoren. Dens C-ben skal dele kolonne med de to modstande på 10 kΩ, og dens E-ben med den sorte ledning.

## hint:e-not-to-minus

Fototransistorens E-ben skal dele kolonne med den sorte ledning.

## hint:led-dark

LED'en lyser, men IR-lyset er kraftigt. Tjek fototransistorens ben.

## hint:led-lit-early

LED'en lyser, men IR-lyset er kraftigt. Tjek fototransistorens ben.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:ir-still-bright

LED'en er stadig mørk. Vælg fototransistoren og træk **IR-lys** ned til 0,01 mW/cm².

## deeper:invisible-light

Dine øjne kan ikke se infrarødt lys, men en fototransistor kan. Lys på dens basisområde laver en strøm, som forstærkes ligesom strømmen ind i en transistors basis. Den bruges i fjernbetjeninger, linjesensorer og alarmer med afbrudt stråle.
