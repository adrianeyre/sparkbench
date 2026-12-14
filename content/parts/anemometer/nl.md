<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **cupanemometer** meet de windsnelheid. Drie bekertjes op een as draaien in de wind, en een magneet op de as sluit één keer per rondje een reedcontact. Het contact sluit één keer per seconde voor elke 2,4 km/h wind.

Hij heeft twee draden, A en B: de twee uiteinden van het contact. Sluit de ene aan op een pin van het board die op INPUT_PULLUP staat en de andere op GND; de pin leest LOW zolang het contact gesloten is (hier de helft van elk rondje). Tel de dalende flanken een paar seconden lang, het liefst met een interrupt: km/h = sluitingen per seconde × 2,4.

Stel tijdens het draaien de **Windsnelheid** in. Hij hoort samen met de windvaan en de regenmeter in een weerstation.
