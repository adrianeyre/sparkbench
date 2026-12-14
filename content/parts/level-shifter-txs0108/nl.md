<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TXS0108**-niveauomzetter verbindt twee logicaspanningen op acht lijnen tegelijk, in beide richtingen, zonder richtingspin. De A-kant werkt op de lagere spanning, van 1,2 tot 3,6 V op VA; de B-kant op de hogere, van 1,65 tot 5,5 V op VB. Een hoog op A1 komt als hoog met de spanning van VB uit op B1, en een hoog van 5 V op B1 komt uit op A1 met hooguit VA.

Hij zit op een klein printje met twee rijen: VA, A1 tot A8 en OE op de ene, VB, B1 tot B8 en GND op de andere. OE moet hoog zijn (verbind hem met VA) om de kanalen te laten werken; is hij laag, dan zweven beide kanten. VA moet altijd de lagere voeding zijn.

Elk kanaal laat signalen door via een schakelaar met zwakke pull-ups, dus hij is geschikt voor logische ingangen, zoals de uitgang van een sensor van 5 V naar een bord van 3,3 V, maar niet voor leds of andere belastingen die stroom nodig hebben.
