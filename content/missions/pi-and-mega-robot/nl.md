<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Een Pi-en-Mega-robot: brein en spieren

## summary

Laat een Pi-achtige computer beslissen en een Mega-achtig bord het werk doen: seriële commando's van de Pi laten twee motoren draaien.

## complete

Het brein denkt en de spieren bewegen. Veel robots verdelen het werk zo: een computer beslist, en een microcontrollerbord stuurt de motoren aan.

## step:add-driver

Er wachten twee borden op de Werkbank. De **Pi-achtige computer** is het brein: zijn Python-programma stuurt de letter F (forward, vooruit) en daarna S (stop). Het **Mega-achtige bord** is de spieren: zijn programma maakt van elke letter motorbewegingen. Selecteer ze allebei om ze te lezen.

Motoren hebben meer stroom nodig dan een pin van een bord kan geven. Voeg dus een **L298N-achtige motordriver** toe en een **batterij** voor de motoren. Verbind de **+** van de batterij met de **12V** van de driver, de **−** met de **GND** van de driver, en verbind die **GND** met de **GND** van de Mega.

## step:control-wires

Nu de stuurdraden. Verbind **D8** van de Mega met **IN1** van de driver, **D9** met **IN2**, **D10** met **IN3** en **D11** met **IN4**.

## step:add-motors

Voeg twee **DC-motoren** toe, één voor elk wiel. Verbind de linkermotor met **OUT1** en **OUT2** van de driver, en de rechtermotor met **OUT3** en **OUT4**.

## step:usb-link

Verbind tot slot het brein met de spieren. Een draad van de **USB**-pin van de Pi naar de **USB**-pin van de Mega is een USB-verbinding: die brengt de commando's over, en geeft de Mega ook stroom. Hier komen beide draden samen in één kolom van de breadboard.

## step:run-it

Druk op **Start**. De Pi start op en stuurt dan F: beide motoren draaien. Twee seconden later stuurt hij S, en ze stoppen. Open de **Seriële monitor** van de Mega om elk commando te zien aankomen.

## tip:run-it

Druk op **Start**, wacht tot de Pi is opgestart en kijk naar de motoren.

## hint:driver-not-powered

Verbind de **+** van de batterij met de **12V** van de driver, en de **−** van de batterij met de **GND** van de driver.

## hint:no-common-ground

Verbind de **GND** van de driver met een **GND**-pin op het Mega-achtige bord, zodat ze het allebei eens zijn over 0 V.

## hint:control-not-wired

Verbind **D8**, **D9**, **D10** en **D11** van de Mega met **IN1**, **IN2**, **IN3** en **IN4** van de driver, in die volgorde.

## hint:motors-not-wired

Elke motor komt aan twee uitgangen: de linker aan **OUT1** en **OUT2**, de rechter aan **OUT3** en **OUT4**. De **+** van de motor gaat naar de eerste van elk paar.

## hint:boards-not-linked

Verbind de **USB**-pin van de Pi met de **USB**-pin van de Mega, via dezelfde kolom van de breadboard of met één draad.

## hint:no-commands

Er is nog geen commando bij de Mega aangekomen. Laat het lopen: de Pi heeft even nodig om op te starten. Kijk of de USB-verbinding de twee **USB**-pinnen verbindt.

## hint:motors-still

Het commando kwam aan, maar de motoren draaiden niet. Kijk of de batterij de driver bereikt en of de stuurdraden naar IN1 tot en met IN4 gaan.

## deeper:why-two

Een computer zoals de Pi is goed in beslissen: hij kan grote programma's draaien, kijken met een camera of praten met internet. Maar soms stopt hij even om andere klusjes te doen. Een microcontrollerbord doet één klein klusje, altijd op tijd. Dus de Pi beslist, en de Mega houdt de motoren in beweging.

## deeper:h-bridge

Elke helft van de driver is een H-brug: vier schakelaars rond een motor. IN1 hoog en IN2 laag laten hem de ene kant op draaien. Wissel ze om en hij draait de andere kant op. Allebei laag, en hij stopt.
