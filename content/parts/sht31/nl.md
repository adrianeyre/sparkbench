<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **SHT31** meet temperatuur en vochtigheid, en is een van de nauwkeurigere goedkope sensoren: ongeveer ±0,3 °C en ±2 % vochtigheid. Hij stuurt elke meting met een checksum mee, zodat een bord kan zien of het bericht onderweg is verminkt.

Hij zit op een klein blauw printje met VIN, GND, SCL, SDA, AD en AL. Dankzij een regelaar werkt hij op 3,3 V of 5 V. Hij praat I2C op 0x44, of 0x45 als je AD hoog maakt, zodat twee een bus kunnen delen. AL is een alarmuitgang waarvoor het bord grenzen kan instellen.

Binnenin zit een klein verwarmingselement. Zet het aan en de meting loopt een paar graden op: het is er om de sensor te drogen nadat hij in zeer vochtige lucht heeft gezeten.
