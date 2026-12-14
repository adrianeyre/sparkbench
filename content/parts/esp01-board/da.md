<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **modul i ESP-01-stil** er et lillebitte board, der næsten kun består af en ESP8266-Wi-Fi-chip, dens flashhukommelse og en antenne trykt i kobber. Det arbejder ved 3,3 V og har kun otte ben i to rækker: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 og GPIO 2.

Det har intet USB-stik, ingen spændingsregulator og intet eget nulstillingskredsløb. Forbind CH_PD (chip enable) til 3,3 V, ellers starter det aldrig, og giv det aldrig 5 V. Dets blå LED sidder på TX-benet og lyser, når det ben er LOW. To rækker ben så tæt sammen passer ikke i et fumlebræt, så det ligger på Værkbænken, og du forbinder hvert ben.

Brug det til at give en lille dims Wi-Fi: en knap på GPIO 0 eller en LED på GPIO 2, der melder til netværket, programmeret i C. I Sparkbench er netværket et foregivet netværk inde i din browser.
