<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **N20 tandwielmotor met encoder** is een piepkleine gelijkstroommotor met een tandwielkast en een sensor die telt hoe ver hij draait. Een magneet op de motor passeert twee Hall-sensoren en geeft pulsen op kanaal A en B: 3 per motoromwenteling, 300 per omwenteling van de uitgaande as.

Door de pulsen te tellen weet je hoe ver een wiel is gedraaid, en door A met B te vergelijken weet je welke kant op. De motor zelf heeft een driver nodig, zoals de TB6612FNG.

Hij wordt gebruikt voor robotwielen die een exacte afstand moeten rijden.
