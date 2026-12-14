<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **ESP32-CAM-lignende kort** er et 3,3 V ESP32-Wi-Fi-kort med et lite kamera på toppen. Under en kjøring velger du bildet foran kameraet, og MicroPython-programmet ditt leser det med `camera`-modulen, for eksempel for å merke når noe endrer seg.

Det har en veldig sterk hvit blitz-LED på GPIO 4 og et spor for microSD-kort. Kortsporet bruker GPIO 2, 4 og 12 til 15, så de pinnene er opptatt når et kort er i bruk. Det har ingen egen USB-kontakt: et ekte kort programmeres gjennom en USB-til-seriell-adapter på U0T- og U0R-pinnene.

Bruk det til kameraprosjekter: slå på et lys når noen dukker opp, eller send en melding over Wi-Fi. I Sparkbench er nettverket et late-som-nettverk inne i nettleseren din.
