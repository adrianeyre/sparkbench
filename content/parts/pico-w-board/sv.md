<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Pico W-stil** är det Pico-liknande kortet med Wi-Fi tillagt. Det har samma RP2040-chip, samma 40 pinnar i samma ordning och samma 3,3 V-logik, plus ett Wi-Fi-chip under en liten metallburk, med antennen tryckt i änden av kortet.

Dess egen LED är kopplad till Wi-Fi-chipet, inte till RP2040. I MicroPython tänder du den med `Pin("LED")`; `Pin(25)` gör inget du kan se. Håll 5 V-signaler borta från dess pinnar.

Använd det för MicroPython- eller C-projekt som pratar via Wi-Fi: skicka sensorvärden till en server och läsa dem tillbaka på ett annat kort. I Sparkbench är nätverket ett låtsasnätverk inuti din webbläsare.
