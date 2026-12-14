## title

Send en knottavlesning fra en ESP32-S3

## summary

Et kort i ESP32-S3-stil kan koble seg til Wi-Fi. Koble en knott til pinne IO4, så sender kortet avlesningen til en falsk tjener.

## complete

Kortet ditt koblet seg til det falske Wi-Fi-et og sendte avlesningen fra knotten. Knotten er en spenningsdeler: midtbenet gir en spenning mellom 0 V og 3,3 V, og ADC-en på kortet gjør den om til et tall. RGB-LED-en på kortet lyser grønt når en POST lykkes. Ingenting forlater nettleseren din.

## step:add-knob

**Kortet i ESP32-S3-stil** ligger på Benken med programmet lastet. Legg til et **potensiometer** (en knott). Ett ytterben går til pinne **3V3** på kortet og det andre til pinne **GND**. Midtbenet går til pinne **IO4**. Trykk på **Hint** for å se hvor.

## step:run

Trykk på **Kjør** og åpne **Nettverksmonitor**. Vent noen sekunder. Hver POST bærer avlesningen fra knotten.

## tip:run

Trykk på **Kjør**, åpne deretter **Nettverksmonitor** og vent noen sekunder.

## hint:needs-knob

Dra et **potensiometer** fra skuffen **Deler**.

## hint:knob-not-on-io4

Midtbenet på knotten må dele kolonne med pinne **IO4** på kortet.

## hint:knob-not-on-3v3

Ett ytterben på knotten må dele kolonne med pinne **3V3** på kortet.

## hint:knob-not-on-gnd

Det andre ytterbenet må dele kolonne med pinne **GND** på kortet.

## hint:no-post

Trykk på **Kjør** og vent noen sekunder. Kortet må koble seg til Wi-Fi først.

## deeper:adc-reading

ESP32-S3 har en 12-bits ADC, så den leser 0 til 4095. Med knotten i midten ligger IO4 på rundt 1,65 V, så avlesningen er omtrent halvparten av 4095. Drei på knotten, og neste POST viser et nytt tall.
