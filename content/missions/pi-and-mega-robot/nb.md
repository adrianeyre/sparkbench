<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

En Pi-og-Mega-robot: hjerne og muskler

## summary

La en Pi-lignende datamaskin bestemme og et kort i Mega-stil handle: seriekommandoer fra Pi-en får to motorer til å snurre.

## complete

Hjernen tenker og musklene beveger seg. Mange roboter deler arbeidet slik: en datamaskin bestemmer, og et mikrokontrollerkort driver motorene.

## step:add-driver

To kort venter på benken. Den **Pi-lignende datamaskinen** er hjernen: Python-programmet sender bokstaven F (fremover), og så S (stopp). **Kortet i Mega-stil** er muskelen: programmet gjør hver bokstav om til motorbevegelser. Velg hvert av dem for å lese det.

Motorer trenger mer strøm enn en pinne på et kort kan gi, så legg til en **motordriver av typen L298N** og et **batteri** til motorene. Koble **+** på batteriet til **12V** på driveren, **−** til **GND** på driveren, og koble den **GND** til **GND** på Mega-en.

## step:control-wires

Nå kommer styreledningene. Koble **D8** på Mega-en til **IN1** på driveren, **D9** til **IN2**, **D10** til **IN3** og **D11** til **IN4**.

## step:add-motors

Legg til to **DC-motorer**, én for hvert hjul. Koble venstre motor til **OUT1** og **OUT2** på driveren, og høyre motor til **OUT3** og **OUT4**.

## step:usb-link

Til slutt kobler du hjernen til muskelen. En ledning fra **USB**-pinnen på Pi-en til **USB**-pinnen på Mega-en er en USB-kobling: den bærer kommandoene, og den gir Mega-en strøm også. Her møtes begge ledningene i én kolonne på koblingsbrettet.

## step:run-it

Trykk **Kjør**. Pi-en starter opp, og sender så F: begge motorene snurrer. To sekunder senere sender den S, og de stopper. Åpne **Seriemonitor** for Mega-en for å se hver kommando komme fram.

## tip:run-it

Trykk **Kjør**, vent til Pi-en har startet, og følg med på motorene.

## hint:driver-not-powered

Koble **+** på batteriet til **12V** på driveren, og **−** på batteriet til **GND** på driveren.

## hint:no-common-ground

Koble **GND** på driveren til en **GND**-pinne på kortet i Mega-stil, så begge er enige om hva 0 V er.

## hint:control-not-wired

Koble **D8**, **D9**, **D10** og **D11** på Mega-en til **IN1**, **IN2**, **IN3** og **IN4** på driveren, i den rekkefølgen.

## hint:motors-not-wired

Hver motor kobles til to utganger: den venstre til **OUT1** og **OUT2**, den høyre til **OUT3** og **OUT4**. **+** på motoren går til den første i hvert par.

## hint:boards-not-linked

Koble **USB**-pinnen på Pi-en og **USB**-pinnen på Mega-en, gjennom samme kolonne på koblingsbrettet eller med én ledning.

## hint:no-commands

Ingen kommando har kommet fram til Mega-en ennå. La det kjøre: Pi-en bruker litt tid på å starte. Sjekk at USB-koblingen går mellom de to **USB**-pinnene.

## hint:motors-still

Kommandoen kom fram, men motorene snurret ikke. Sjekk at batteriet når fram til driveren, og at styreledningene går til IN1 til IN4.

## deeper:why-two

En datamaskin som Pi-en er flink til å bestemme: den kan kjøre store programmer, se med et kamera eller snakke med internett. Men den kan stoppe et øyeblikk for å gjøre andre jobber. Et mikrokontrollerkort gjør én liten jobb, alltid i tide. Så Pi-en bestemmer, og Mega-en holder motorene i gang.

## deeper:h-bridge

Hver halvdel av driveren er en H-bro: fire brytere rundt en motor. IN1 høy og IN2 lav får den til å snurre én vei. Bytt dem om, og den snurrer andre veien. Begge lave, og den stopper.
