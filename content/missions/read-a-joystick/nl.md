## title

Lees een joystick

## summary

Een duimjoystick is twee potentiometers en een knop. Een bord leest waar de stick staat.

## complete

Het bord las je stick. In rust zit elke as dicht bij het midden, ongeveer 512. Helemaal naar één kant geduwd leest hij ongeveer 1023. De stick is twee potentiometers, een voor links en rechts en een voor omhoog en omlaag. De stick indrukken is een knop.

## step:add-stick

Een **microcontroller**-bord met een rode en een groene led staat op het bord. Voeg een **joystick** toe. Sluit zijn pinnen VRx en VRy aan op de pinnen A0 en A1 van het bord, en zijn pin SW op pin 2. Sluit zijn pin **+5V** aan op de pin 5V van het bord, en zijn pin GND op de zwarte draad.

## step:press-stick

Druk op **Start** en open de **Seriële monitor**. Het bord print X en Y, allebei dicht bij 512. Selecteer de joystick en gebruik **Ingedrukt houden**. Het bord voegt het woord “pressed” toe.

## tip:press-stick

Druk op **Start**. Open de **Seriële monitor**. Druk de stick in.

## hint:needs-stick

Sleep een **joystick** uit de la **Onderdelen** naar de werkbank.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vrx-not-on-a0

VRx van de joystick moet verbonden zijn met pin A0 van het bord.

## hint:vry-not-on-a1

VRy van de joystick moet verbonden zijn met pin A1 van het bord.

## hint:sw-not-on-pin

SW van de joystick moet verbonden zijn met pin 2 van het bord.

## hint:vcc-not-on-5v

De pin +5V van de joystick moet verbonden zijn met de pin 5V van het bord.

## hint:gnd-not-to-minus

De pin GND van de joystick moet verbonden zijn met de zwarte draad.

## hint:press-not-seen

Het bord heeft de druk niet gezien. Druk op **Start**, selecteer dan de joystick en gebruik **Ingedrukt houden**. Controleer de vijf draden.

## deeper:two-pots

Elke as is een potentiometer van 10 kΩ met de stick op zijn sleper. In het midden zit de sleper op de helft van de voedingsspanning, dus het bord leest ongeveer 512 van 1023. Duw de stick de ene kant op en de spanning stijgt. Duw hem de andere kant op en hij daalt.
