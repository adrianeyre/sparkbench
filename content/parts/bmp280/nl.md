<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **BMP280** meet luchtdruk en temperatuur. Luchtdruk is het gewicht van de lucht boven je: ongeveer 1013 hPa op zeeniveau, en minder naarmate je hoger komt. Een bord dat de druk kent, kan dus zijn hoogte uitrekenen, ongeveer 1 m per 0,12 hPa. De druk daalt ook vóór slecht weer, en daarom voorspellen barometers regen.

Hij zit op een klein paars printje met zes pinnen: VCC, GND, SCL, SDA, CSB en SDO. Er is geen regelaar, dus hij werkt alleen op 3,3 V: 5 V op VCC beschadigt hem. Als je CSB met rust laat, praat hij I2C, op adres 0x76, of 0x77 als je SDO hoog maakt. Trek CSB laag en hij schakelt over op SPI tot je hem uitzet: SCL wordt de klok, SDA de data-in en SDO de data-uit.

De chip heeft zijn eigen kalibratiegetallen. Een bibliotheek leest ze één keer en gebruikt ze om elke ruwe meting om te zetten in graden en pascal.
