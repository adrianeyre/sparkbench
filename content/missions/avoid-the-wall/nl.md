<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Obstakels ontwijken

## summary

Verbind de ultrasone sensor van de robot met het bord, zodat zijn programma hem kan laten stoppen voordat hij tegen een muur botst.

## complete

Je robot stopte voor de muur zonder hem te raken. Het programma laat de sensor ongeveer vijftig keer per seconde een geluidje sturen. Als de echo zegt dat iets dichterbij is dan 20 cm, stopt hij en draait hij weg.

## step:add-echo-resistor

De **Echo**-draad van de sensor moet via een **weerstand** naar pin 11 van het bord. De weerstand beschermt de pin als er iets misgaat. Zet de weerstand waar de doorzichtige hint hem laat zien.

## step:stop-in-time

Open de **Arena** en druk op **Start**. De robot rijdt naar de muur. Hij moet stoppen op de doelzone, ongeveer 20 cm van de muur, en hem nooit raken. Daarna draait hij weg.

## tip:stop-in-time

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:needs-resistor

Voeg een weerstand toe uit de onderdelenlade.

## hint:echo-not-joined

De weerstand moet de Echo-draad van de sensor verbinden met pin 11 van het bord. Zet hem waar de doorzichtige hint hem laat zien.

## hint:missed-stop-zone

De robot stopte niet op de doelzone. Kijk of je in de Arena start.

## hint:hit-the-wall

De robot raakte de muur. Zonder echo kan het programma niet weten hoe ver de muur is. Kijk of de weerstand de Echo-draad met pin 11 verbindt.

## deeper:speed-of-sound

Geluid gaat ongeveer 343 meter per seconde, of 0.0343 cm per microseconde. Het geluidje gaat naar de muur en terug, dus de afstand is de echotijd × 0.0343 ÷ 2. Dat is hetzelfde als de echotijd ÷ 58, zoals het programma het uitrekent.
