<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **AHT20** is een goedkope temperatuur- en vochtigheidssensor. Hij meet temperatuur tot op ongeveer ±0,3 °C en vochtigheid tot op ongeveer ±2 %, ruim genoeg voor een kamer, een kast of een bloempot.

Hij heeft vier pinnen: VIN, GND, SCL en SDA. Hij werkt op 2,2 V tot 5,5 V en antwoordt altijd op I2C-adres 0x38, dus er past maar één op een bus. Een bord vraagt hem te meten, wacht ongeveer 80 ms terwijl een bezet-vlag is gezet, en leest dan temperatuur en vochtigheid samen.

Hij vervangt de oudere AHT10, en bibliotheken voor de één werken meestal ook met de ander.
