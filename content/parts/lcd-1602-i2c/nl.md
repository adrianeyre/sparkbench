<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Deze **LCD 1602** heeft aan de achterkant een klein printje, een I2C-backpack genoemd. De backpack zet twee I2C-draden, SDA en SCL, om in de 16 draden die het scherm nodig heeft. Het scherm gebruikt dus maar vier pinnen: voeding, aarde, SDA en SCL.

De backpack antwoordt op adres 0x27 of 0x3F. Hij heeft een blauw knopje voor het contrast, en een jumper die erop moet zitten om de achtergrondverlichting te laten branden.

Hij wordt gebruikt voor tekst als een board weinig pinnen over heeft.
