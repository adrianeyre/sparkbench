## title

Kies een Schmitt-inverter

## summary

Elke Schmitt-inverter, een weerstand en een condensator maken een regelmatige knipperaar.

## complete

De Schmitt-inverter maakt een klok. De condensator laadt op via de weerstand tot de poort omklapt, en ontlaadt dan via de weerstand tot de poort terugklapt. De 74HCT14, de 74LS14 en de CD40106 doen dit allemaal.

## step:add-chip

Een gele **led** staat klaar op de uitgang van de poort. Voeg een **Schmitt-inverter**-chip toe over de middelste opening, bij de led. Elke kan: een 74HCT14, een 74LS14 of een CD40106.

## step:add-timing

Voeg een **weerstand** van 47 kΩ toe van de uitgang van de poort terug naar zijn ingang. Voeg dan een **condensator** van 10 µF toe van de ingang naar de −-kant, met zijn +-pootje op de ingang. Druk op **Start** en kijk hoe de led knippert.

## hint:needs-gate

Sleep de Schmitt-inverter-chip uit de lade **Onderdelen** naar de middelste opening.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:needs-resistor

Sleep een weerstand uit de lade **Onderdelen**.

## hint:needs-capacitor

Sleep een condensator uit de lade **Onderdelen**.

## hint:cap-not-on-input

Het +-pootje van de condensator moet verbonden zijn met de ingang van de poort (pin 1).

## hint:cap-minus

Het −-pootje van de condensator moet verbonden zijn met de −-kant.

## hint:keep-running

Laat het een paar seconden draaien zodat je het kunt zien knipperen.

## hint:never-on

De led is nog niet aangegaan. Controleer hoe hij zit en of de chip stroom heeft.

## hint:never-off

De led blijft aan. Staat de condensator op 10 µF en de weerstand op 47 kΩ, en verbindt de weerstand de uitgang met de ingang?

## deeper:hysteresis

Elke Schmitt-poort heeft twee schakelniveaus, met een tussenruimte. Die tussenruimte voorkomt dat de uitgang klappert. Daardoor kunnen één poort, één weerstand en één condensator een schone puls maken. Grotere waarden geven een langzamer geknipper.
