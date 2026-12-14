<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **skålanemometer** måler vindhastighed. Tre skåle på en aksel drejer i vinden, og en magnet på akslen lukker en reedkontakt én gang pr. omgang. Kontakten lukker én gang i sekundet for hver 2,4 km/t vind.

Det har to ledninger, A og B: kontaktens to ender. Forbind den ene til et ben på et board, sat som INPUT_PULLUP, og den anden til GND; benet læser LOW, mens kontakten er lukket (her i halvdelen af hver omgang). Tæl de faldende flanker, helst med et interrupt, over et par sekunder: km/t = lukninger pr. sekund × 2,4.

Indstil **Vindhastighed** under en kørsel. Det sidder sammen med vindfanen og regnmåleren i en vejrstation.
