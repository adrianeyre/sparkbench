<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **windvaan** vertelt uit welke richting de wind waait. Zijn staart draait een magneet over acht reedcontacten, elk met een eigen weerstand; tussen twee contacten sluiten ze allebei, dus hij heeft 16 standen, elk met een eigen weerstand, van 688 Ω tot 120 kΩ.

Hij heeft twee draden, A en B. Zet een weerstand van 10 kΩ van de ene draad naar 5 V en de andere draad aan GND, en lees het midden op een analoge pin: elke richting geeft een eigen spanning. Zoek bij de meting de dichtstbijzijnde waarde in een tabel van de 16 richtingen (noord is 33 kΩ, oost 1 kΩ, zuid 3,9 kΩ, west 120 kΩ).

Stel tijdens het draaien de **Windrichting** in, in stappen van 22,5°; hij springt naar de dichtstbijzijnde van zijn 16 richtingen.
