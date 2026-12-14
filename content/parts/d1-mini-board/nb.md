<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **D1 mini-lignende kort** er et lite ESP8266-Wi-Fi-kort, omtrent på størrelse med et frimerke. Wi-Fi-brikken og flashminnet sitter under et metallokk rett på kortet. Det går på 3,3 V, med pinnene D0 til D8, én analog inngang (A0), og 5 V- og 3,3 V-pinner til resten av kretsen din.

Den blå LED-en er på D4 og lyser når den pinnen er LOW. Du programmerer det i C eller MicroPython. For å spare batteri kan det gå i dyp søvn, men det våkner bare igjen hvis du kobler D0 til RST: når søvnen er over, sender D0 en LOW-puls og nullstiller kortet.

Bruk det til Wi-Fi-sensorer som våkner, sender en måling og sovner igjen. I Sparkbench er nettverket et late-som-nettverk inne i nettleseren din.
