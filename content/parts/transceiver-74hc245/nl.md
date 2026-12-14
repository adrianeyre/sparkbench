<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC245** geeft acht signalen door tussen twee kanten, A en B. Hij heet een bustransceiver.

Als DIR hoog is, kopiëren B0 tot B7 de waarden van A0 tot A7. Als DIR laag is, kopieert A de waarden van B. Elke uitgang is sterk, dus hij kan zwakke signalen versterken.

Als OĒ hoog is, laat hij beide kanten los. Dan kunnen andere chips dezelfde draden gebruiken. Zo delen veel chips één databus.

Hij werkt op 2 V tot 6 V en heeft 20 pinnen.
