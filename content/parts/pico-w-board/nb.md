<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Pico W-lignende kort** er det Pico-lignende kortet med Wi-Fi lagt til. Det har samme RP2040-brikke, de samme 40 pinnene i samme rekkefølge og samme 3,3 V-logikk, pluss en Wi-Fi-brikke under en liten metallboks, med antennen trykt i enden av kortet.

Egen LED er koblet til Wi-Fi-brikken, ikke til RP2040. I MicroPython tenner du den med `Pin("LED")`; `Pin(25)` gjør ingenting du kan se. Hold 5 V-signaler unna pinnene.

Bruk det til MicroPython- eller C-prosjekter som snakker over Wi-Fi: sende sensormålinger til en server og lese dem igjen på et annet kort. I Sparkbench er nettverket et late-som-nettverk inni nettleseren din.
