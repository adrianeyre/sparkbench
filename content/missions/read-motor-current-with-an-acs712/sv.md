## title

Läs av motorström med en ACS712

## summary

En ACS712 leder en last ström och ger en spänning som följer den. Ett kort läser spänningen och räknar ut strömmen.

## complete

Din strömmätare fungerar. Hela motorns ström flyter genom ACS712. Dess OUT-stift vilar på halva matningen, 2,5 V, och rör sig 185 mV för varje ampere. Kortet läser OUT på sitt A0-stift och räknar ut milliampere.

## step:add-motor

**ACS712-strömsensorn** sitter redan på Arbetsbänken, kopplad till kortet. Dess IP+ sitter på den röda kabeln och dess IP− väntar på en last. Lägg till en **likströmsmotor**. Dess +-ben går i den kolumn där ACS712:s IP−-kabel slutar. Dess −-ben går vid den svarta kabeln.

## step:run-motor

Tryck på **Kör** och öppna **Seriemonitor**. Motorn startar och kortet skriver ut dess ström i milliampere.

## tip:run-motor

Tryck på **Kör** och öppna **Seriemonitor**.

## hint:needs-motor

Dra en **likströmsmotor** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:motor-not-on-ipm

Motorns +-ben måste dela kolumn med änden av ACS712:s IP−-kabel.

## hint:motor-not-to-minus

Motorns −-ben måste dela kolumn med den svarta kabeln.

## hint:out-not-on-a0

ACS712:s OUT-kabel måste nå kortets **A0**-stift. Den är redan kopplad: flytta den inte.

## hint:no-reading

Kortet har inte skrivit ut någon avläsning. Tryck på **Kör** och kolla att motorn sitter på plats.

## hint:motor-turns

Motorströmmen är inte rätt än.

## hint:motor-not-fed

Ingen ström når motorn. Kolla att båda benen sitter i rätt kolumner.

## deeper:half-supply

Sensorn kan mäta ström åt båda hållen, så noll ström ligger mitt i dess område: 2,5 V. En 5 A-del rör sig 185 mV för varje ampere, från ungefär 1,6 V vid −5 A till 3,4 V vid +5 A. Ett kort med en 10-bitars läsare ser steg på ungefär 26 mA.
