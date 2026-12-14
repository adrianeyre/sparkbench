<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **ESP-01-lignende modul** er et bitte lite kort som er lite mer enn en ESP8266-Wi-Fi-brikke, flashminnet og en antenne trykt i kobber. Den går på 3,3 V og har bare åtte pinner i to rader: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 og GPIO 2.

Den har ingen USB-kontakt, ingen spenningsregulator og ingen egen nullstillingskrets. Koble CH_PD (brikke på) til 3,3 V, ellers starter den aldri, og gi den aldri 5 V. Den blå LED-en er på TX-pinnen og lyser når den pinnen er LOW. To pinnerader så tett sammen passer ikke i et koblingsbrett, så den ligger på benken, og du kobler hver pinne med ledning.

Bruk den til å gi en liten dings Wi-Fi: en knapp på GPIO 0 eller en LED på GPIO 2 som rapporterer til nettverket, programmert i C. I Sparkbench er nettverket et late-som-nettverk inne i nettleseren din.
