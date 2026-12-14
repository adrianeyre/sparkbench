<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **draaiencoder** is een knop die eindeloos rond en rond draait, zonder aanslag. Hij klikt terwijl hij draait. Elke klik is één **rastpunt**.

Binnenin zitten twee schakelcontacten. Als je één klik draait, gaan de Pins CLK en DT LOW en weer HIGH, de ene vlak voor de andere. Welke het eerst verandert, vertelt het programma welke kant je op draaide. Dit heet een **quadratuur**signaal. Het board heeft pull-ups van 10 kΩ op CLK en DT, dus sluit ook + en GND aan.

Druk de knop in en de Pin SW wordt met GND verbonden. SW heeft geen pull-up, dus gebruik INPUT_PULLUP.

Op de werkbank sleep je de knop of scrol je erover tijdens het draaien om hem één klik per keer te draaien. De Encoder-bibliotheek telt vier stappen per klik.
