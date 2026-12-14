## title

Aflæs en joystick

## summary

En tommelfinger-joystick er to potentiometre og en knap. Et board aflæser, hvor stikken står.

## complete

Boardet aflæste din stik. I hvile ligger hver akse tæt på midten, omkring 512. Skubbet helt ud til den ene ende læser den omkring 1023. Stikken er to potentiometre, et til venstre og højre og et til op og ned. At trykke stikken ind er en knap.

## step:add-stick

Et **mikrocontroller**-board med en rød og en grøn LED sidder på brættet. Tilføj en **joystick**. Forbind dens ben VRx og VRy til boardets ben A0 og A1, og dens ben SW til ben 2. Forbind dens ben **+5V** til boardets ben 5V, og dens ben GND til den sorte ledning.

## step:press-stick

Tryk på **Kør** og åbn **Serial-monitor**. Boardet udskriver X og Y, begge tæt på 512. Vælg joysticken og brug **Tryk og hold**. Boardet tilføjer ordet “pressed”.

## tip:press-stick

Tryk på **Kør**. Åbn **Serial-monitor**. Tryk stikken ind.

## hint:needs-stick

Træk en **joystick** fra skuffen **Dele** over på værkbænken.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:vrx-not-on-a0

Joystickens VRx skal forbindes til boardets ben A0.

## hint:vry-not-on-a1

Joystickens VRy skal forbindes til boardets ben A1.

## hint:sw-not-on-pin

Joystickens SW skal forbindes til boardets ben 2.

## hint:vcc-not-on-5v

Joystickens ben +5V skal forbindes til boardets ben 5V.

## hint:gnd-not-to-minus

Joystickens ben GND skal forbindes til den sorte ledning.

## hint:press-not-seen

Boardet har ikke set trykket. Tryk på **Kør**, vælg derefter joysticken og brug **Tryk og hold**. Tjek de fem ledninger.

## deeper:two-pots

Hver akse er et 10 kΩ-potentiometer med stikken på slæbekontakten. Centreret ligger slæbekontakten på halvdelen af forsyningsspændingen, så boardet læser omkring 512 af 1023. Skub stikken den ene vej, og spændingen stiger. Skub den den anden vej, og den falder.
