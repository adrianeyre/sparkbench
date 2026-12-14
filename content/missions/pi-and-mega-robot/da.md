<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

En Pi-og-Mega-robot: hjerne og muskler

## summary

Lad en Pi-lignende computer bestemme og et board i Mega-stil handle: serielle kommandoer fra Pi'en får to motorer til at dreje.

## complete

Hjernen tænker, og musklerne bevæger sig. Mange robotter deler arbejdet sådan: en computer bestemmer, og et mikrocontrollerboard styrer motorerne.

## step:add-driver

To boards venter på værkbænken. Den **Pi-lignende computer** er hjernen: dens Python-program sender bogstavet F (frem) og så S (stop). **Boardet i Mega-stil** er musklerne: dets program laver hvert bogstav om til motorbevægelser. Vælg hver af dem for at læse det.

Motorer skal have mere strøm, end et ben på et board kan give, så tilføj en **motordriver i L298N-stil** og et **batteri** til motorerne. Forbind batteriets **+** med driverens **12V**, dets **−** med driverens **GND**, og forbind den **GND** med Mega'ens **GND**.

## step:control-wires

Nu styreledningerne. Forbind Mega'ens **D8** med driverens **IN1**, **D9** med **IN2**, **D10** med **IN3** og **D11** med **IN4**.

## step:add-motors

Tilføj to **DC-motorer**, én til hvert hjul. Forbind den venstre motor med driverens **OUT1** og **OUT2**, og den højre motor med **OUT3** og **OUT4**.

## step:usb-link

Til sidst skal hjernen forbindes med musklerne. En ledning fra Pi'ens **USB**-ben til Mega'ens **USB**-ben er en USB-forbindelse: den bærer kommandoerne, og den giver også Mega'en strøm. Her mødes begge ledninger i én kolonne på fumlebrættet.

## step:run-it

Tryk på **Kør**. Pi'en starter op og sender så F: begge motorer drejer. To sekunder senere sender den S, og de stopper. Åbn Mega'ens **Serial-monitor** for at se hver kommando komme frem.

## tip:run-it

Tryk på **Kør**, vent på, at Pi'en starter, og hold øje med motorerne.

## hint:driver-not-powered

Forbind batteriets **+** med driverens **12V** og batteriets **−** med driverens **GND**.

## hint:no-common-ground

Forbind driverens **GND** med et **GND**-ben på boardet i Mega-stil, så de begge er enige om, hvad 0 V er.

## hint:control-not-wired

Forbind Mega'ens **D8**, **D9**, **D10** og **D11** med driverens **IN1**, **IN2**, **IN3** og **IN4** i den rækkefølge.

## hint:motors-not-wired

Hver motor forbindes med to udgange: den venstre med **OUT1** og **OUT2**, den højre med **OUT3** og **OUT4**. Motorens **+** går til den første i hvert par.

## hint:boards-not-linked

Forbind Pi'ens **USB**-ben og Mega'ens **USB**-ben gennem den samme kolonne på fumlebrættet eller med én ledning.

## hint:no-commands

Der er ikke nået nogen kommando frem til Mega'en endnu. Lad den køre: Pi'en er lidt tid om at starte. Tjek, at USB-forbindelsen forbinder de to **USB**-ben.

## hint:motors-still

Kommandoen kom frem, men motorerne drejede ikke. Tjek, at batteriet når frem til driveren, og at styreledningerne går til IN1 til IN4.

## deeper:why-two

En computer som Pi'en er god til at bestemme: den kan køre store programmer, se med et kamera eller tale med internettet. Men den kan stoppe et øjeblik for at lave andre ting. Et mikrocontrollerboard laver én lille opgave, altid til tiden. Så Pi'en bestemmer, og Mega'en holder motorerne i gang.

## deeper:h-bridge

Hver halvdel af driveren er en H-bro: fire kontakter rundt om en motor. IN1 høj og IN2 lav får den til at dreje den ene vej. Byt dem om, så drejer den den anden vej. Begge lave, og den stopper.
