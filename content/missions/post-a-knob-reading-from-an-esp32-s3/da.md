## title

Send en knapaflæsning fra en ESP32-S3

## summary

Et board i ESP32-S3-stil kan tilslutte sig Wi-Fi. Forbind en knap til ben IO4, så sender boardet dens aflæsning til en falsk server.

## complete

Dit board sluttede sig til det falske Wi-Fi og sendte knappens aflæsning. Knappen er en spændingsdeler: dens midterben giver en spænding mellem 0 V og 3,3 V, og boardets ADC gør den til et tal. RGB-LED'en på boardet bliver grøn, når en POST lykkes. Intet forlader din browser.

## step:add-knob

**ESP32-S3-boardet** ligger på Værkbænken med sit program indlæst. Tilføj et **potentiometer** (en knap). Det ene yderben går til boardets ben **3V3** og det andet til dets ben **GND**. Dets midterben går til ben **IO4**. Tryk på **Hint** for at se hvor.

## step:run

Tryk på **Kør** og åbn **Netværksmonitor**. Vent et par sekunder. Hver POST bærer knappens aflæsning.

## tip:run

Tryk på **Kør**, åbn derefter **Netværksmonitor** og vent et par sekunder.

## hint:needs-knob

Træk et **potentiometer** fra skuffen **Dele**.

## hint:knob-not-on-io4

Knappens midterben skal dele kolonne med boardets ben **IO4**.

## hint:knob-not-on-3v3

Det ene yderben på knappen skal dele kolonne med boardets ben **3V3**.

## hint:knob-not-on-gnd

Det andet yderben skal dele kolonne med boardets ben **GND**.

## hint:no-post

Tryk på **Kør** og vent et par sekunder. Boardet skal først tilslutte sig Wi-Fi.

## deeper:adc-reading

ESP32-S3 har en 12-bit ADC, så den læser 0 til 4095. Med knappen i midten ligger IO4 på omkring 1,65 V, så aflæsningen er omkring halvdelen af 4095. Drej på knappen, og den næste POST viser et nyt tal.
