## title

Een NEMA 17 stap voor stap laten draaien

## summary

Een step-stick-driver maakt van twee eenvoudige signalen, STEP en DIR, de spoelstromen die een NEMA 17-stappenmotor nodig heeft.

## complete

Je NEMA 17 draait twee keer rond de ene kant op en twee keer terug, terwijl hij versnelt en vertraagt. Elke puls op STEP is één stap. DIR zegt welke kant op. A4988- en DRV8825-drivers heten step-sticks, en ze doen hetzelfde werk. Het board hoeft de grote spoelstroom nooit zelf te schakelen.

## step:add-driver

Voeg een **step-stick-driver** toe. Een **A4988** is een goed begin; een **DRV8825** zou ook werken. Zijn STEP- en DIR-pinnen gaan naar pinnen 3 en 4 van het board. Zijn VMOT-pin gaat bij de rode draad en zijn GND-pin bij de zwarte draad. Verbind bij een A4988 RST en SLP en zet VDD bij de 5 V van het board.

## step:add-motor

Voeg een **Stappenmotor NEMA 17** toe. Zijn vier draden gaan naar de spoelpinnen van de driver: 1A en 1B voor de eerste spoel, 2A en 2B voor de tweede. Druk op **Start**: de motor draait twee keer rond en dan twee keer terug.

## hint:needs-driver

Sleep een **step-stick-driver**, zoals een A4988, uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:step-not-on-pin

STEP van de driver moet een kolom delen met pin 3 van het board.

## hint:dir-not-on-pin

DIR van de driver moet een kolom delen met pin 4 van het board.

## hint:vmot-not-to-plus

VMOT van de driver moet een kolom delen met de rode draad.

## hint:gnd-not-to-minus

GND van de driver moet een kolom delen met de zwarte draad.

## hint:needs-motor

Sleep een **Stappenmotor NEMA 17** uit de la **Onderdelen**.

## hint:motor-current

De motor krijgt nog niet de juiste stroom.

## hint:motor-still

Er komt geen stroom bij de spoelen van de motor. Controleer of zijn draden 1A, 1B, 2A en 2B raken en of de driver voeding heeft.

## hint:program-silent

Het programma heeft zijn bewegingen nog niet afgemaakt. Als de motor stilstaat, heeft de driver misschien geen voeding op VDD, of zijn RST en SLP misschien niet verbonden.

## deeper:microsteps

Een NEMA 17 heeft 200 hele stappen voor één rondje nodig. De driver kan elke stap ook splitsen in halve, kwart en kleinere stappen. De MS-pinnen kiezen dit. Kleinere stappen maken de motor soepeler en stiller.

## deeper:current-limit

Een step-stick houdt de spoelstroom op de **stroomlimiet** die je instelt, zodat de spoelen niet verbranden. De eigen voeding van de motor van 12 V is veel meer dan zijn spoelen nodig hebben. De driver hakt die in pulsen die precies de juiste stroom geven.
