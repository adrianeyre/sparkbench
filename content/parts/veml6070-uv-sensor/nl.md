<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **uv-sensor** meet ultraviolet licht, het deel van zonlicht dat zonnebrand veroorzaakt. Deze is een klein printje met de VEML6070-chip, die het uv-licht telt dat op zijn kleine venstertje valt en de telling als getal geeft. Een hogere telling betekent een hogere uv-index.

Zijn pinnen zijn VIN, GND, SCL, SDA en ACK. Hij praat via I2C, met de adressen 0x38 en 0x39. Dit printje heeft geen pull-upweerstanden, dus SDA en SCL hebben elk een weerstand naar de voeding nodig (4,7 kΩ is gebruikelijk). De integratietijd, ingesteld door een commando van het board, is hoe lang de chip telt voor elke meting: een langere tijd geeft grotere, gevoeligere metingen, maar ze komen langzamer. ACK is een alarmuitgang die je onaangesloten kunt laten.

Hij wordt gebruikt in weerstations en draagbare uv-meters, om te waarschuwen wanneer het tijd is om schaduw te zoeken.
