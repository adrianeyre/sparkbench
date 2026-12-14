## title

Een motor aansturen

## summary

Een transistor schakelt een motor, en een diode vangt de schop op als hij stopt.

## overview

Een motor heeft veel meer stroom nodig dan een led. Een kleine schakelaar of een pin van een microcontroller kan die niet dragen. Dus doet een **transistor** het zware werk. Een kleine stroom in de basis laat een grote stroom door de motor lopen.

Een motor is ook een spoel van draad. Als je de stroom afknipt, duwt de spoel terug. Hij maakt een korte, hoge spanningspiek. Dat is de **schop**. Die kan de transistor kapotmaken.

Een **vrijloopdiode** lost dat op. Hij zit over de motor, de verkeerde kant op. Normaal doet hij niets. Als de schop komt, geeft hij de stroom een veilige weg om de spoel heen.

## components

- **Batterijpakket**: 4 × AA-cellen, ongeveer 6 V.
- **Schakelaar**: staat voor een knop of een pin van een microcontroller. Hij begint uit.
- **Basisweerstand**: 2,2 kΩ. Hij begrenst de basisstroom.
- **Darlingtontransistor**: een TIP120. Hij schakelt de motor.
- **DC-motor**: de belasting.
- **Gelijkrichterdiode**: de vrijloopdiode, over de motor.

## circuit

Druk op **Start**. De motor staat stil.

Selecteer de schakelaar en vink **Schakelaar aan** aan. De motor komt op gang. Het duurt even, want hij heeft gewicht te verplaatsen.

Zet weer uit. De motor loopt uit tot hij stilstaat. De diode neemt de schop op, dus de transistor blijft veilig.

## maths

De basisweerstand bepaalt de basisstroom. De Darlington heeft ongeveer 1,4 V nodig:

$$ I_B = (V − 1.4) / R_B $$

Dat is ongeveer {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. De transistor maakt daar een veel grotere motorstroom van.

Een draaiende motor maakt zijn eigen spanning, de **tegenspanning**. Die duwt tegen de batterij in. Een draaiende motor neemt dus minder stroom op dan een vastzittende. Op dit moment neemt de motor {{ I(motor) }} op, en zijn vermogen is {{ P(motor) }}.

## deeper:speed

Om de snelheid van een motor te veranderen, zet je hem heel snel aan en uit. Dit heet **PWM**. Als hij de helft van de tijd aan staat, krijgt de motor ongeveer het halve vermogen. De diode is hier nog belangrijker, want de schop komt elke cyclus.
