<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **optisk fingeravtrykkleser** tar bilde av en finger gjennom et glassprisme og gjør linjene om til en mal den kan sammenligne med. Den lagrer opptil 127 maler i sitt eget minne og snakker med et kort over seriell på 57600 baud, i pakkene som Adafruit Fingerprint-biblioteket sender.

Ledningene er V+ (3,6–6 V), TX, RX, GND, WAKEUP og 3.3VT. Kryss de serielle linjene: kortets TX til leserens RX, og leserens TX til kortets RX. WAKEUP går høy mens en finger ligger på glasset. I denne simulatoren starter minnet med to fingre registrert: A som #1 og B som #2.

Velg **Finger på glasset** under en kjøring: ingen finger, A, B eller C, en fremmed helt til et program registrerer den ved å lese den to ganger og lagre modellen.
