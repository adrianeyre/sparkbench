<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Deze **RGB-ledring** heeft 12 kleurenleds in een cirkel. Elke led heeft een piepklein chipje erin (WS2812B-stijl), dus je kunt elke led op zijn eigen kleur zetten.

Het board stuurt alle kleuren over één datadraad naar DIN. Elke led houdt zijn eigen kleur en geeft de rest door via DOUT, dus ringen en strips kunnen aan elkaar worden gekoppeld.

Elke led trekt tot 60 mA bij helemaal wit. Een kleine weerstand (300 tot 500 Ω) in de datadraad en een grote condensator over de voeding helpen hem betrouwbaar te werken. Hij werkt op 5 V.
