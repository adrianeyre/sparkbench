## title

De omwentelingen van een motor tellen

## summary

Een TB6612FNG laat een kleine N20-tandwielmotor draaien. Zijn encoder stuurt pulsen, zodat het bord omwentelingen kan tellen en de snelheid kan bepalen.

## complete

De N20 draait en het bord telt zijn encoderpulsen. Drie pulsen zijn één omwenteling van de motor, en 300 zijn één omwenteling van de as, door de tandwielkast van 100 op 1. Het bord maakt van de telling toeren per minuut. Omwentelingen tellen is hoe een robot weet hoe ver hij heeft gereden.

## step:add-driver

Voeg een **TB6612FNG-driver** toe. Zijn pinnen AIN1, AIN2, PWMA en STBY gaan naar pin 7, 8, 5 en 9 van het bord. Zijn VM-pin komt bij de rode draad, zijn VCC op 5V van het bord en zijn GND-pinnen bij de zwarte draad.

## step:add-motor

Voeg een **N20-tandwielmotor met encoder** toe. Zijn twee motorpinnen gaan naar AO1 en AO2 van de driver. Zijn encoderpin C1 gaat naar pin 2 van het bord. Zijn GND komt bij de zwarte draad en de encodervoeding op 5V van het bord. Druk op **Start**: de motor draait en de Seriële monitor toont zijn toeren per minuut.

## hint:needs-driver

Sleep een **TB6612FNG-driver** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:ain1-not-on-pin

AIN1 van de driver moet een kolom delen met pin 7 van het bord.

## hint:pwma-not-on-pin

PWMA van de driver moet een kolom delen met pin 5 van het bord.

## hint:stby-not-on-pin

STBY van de driver moet een kolom delen met pin 9 van het bord.

## hint:vm-not-to-plus

VM van de driver moet een kolom delen met de rode draad.

## hint:gnd-not-to-minus

GND van de driver moet een kolom delen met de zwarte draad.

## hint:needs-motor

Sleep een **N20-tandwielmotor met encoder** uit de la **Onderdelen**.

## hint:motor-not-on-ao1

M1 van de motor moet een kolom delen met AO1 van de driver.

## hint:encoder-not-on-pin

C1 van de encoder moet een kolom delen met pin 2 van het bord.

## hint:motor-current

De motor krijgt nog niet de juiste stroom.

## hint:motor-still

De motor draait niet. Controleer of STBY is aangesloten: de driver slaapt tot STBY hoog wordt.

## deeper:standby-pin

De TB6612FNG heeft een standby-pin. Laag gehouden zet hij beide motoren uit om stroom te besparen. Het Programma zet STBY hoog om de driver wakker te maken, dus een ontbrekende STBY-draad stopt de motor.

## deeper:why-an-encoder

Een motor zonder encoder draait, maar niemand weet hoe ver hij gedraaid is. De encoder maakt een puls voor elk deel van een omwenteling. Tel de pulsen en je kent de omwentelingen. Twee encoderkanalen vertellen je ook welke kant hij op draaide.
