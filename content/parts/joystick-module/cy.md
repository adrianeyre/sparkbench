<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **modiwl ffon reoli** yn ffon fawd ar fwrdd bach. O dan y ffon mae dau botensiomedr 10 kΩ. Mae un ar gyfer chwith a dde, ar VRx. Mae'r llall ar gyfer i lawr ac i fyny, ar VRy.

Pan fydd y ffon yn y canol, mae pob allbwn ar hanner y cyflenwad, felly mae analogRead yn rhoi tua 512. Gwthiwch hi'r holl ffordd ac mae'r darlleniad yn mynd yn agos at 0 neu agos at 1023.

Gwasgwch y ffon i lawr i gysylltu SW â GND. Nid oes gan SW dynnu i fyny, felly defnyddiwch INPUT_PULLUP.

Ar y Mainc, llusgwch y ffon yn ystod Rhediad. Gollyngwch ac mae'n neidio'n ôl i'r canol.
