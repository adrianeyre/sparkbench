<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **IRF9540** is een P-kanaal-MOSFET. Hij werkt andersom dan een N-kanaal-MOSFET. Hij gaat aan als zijn gate flink onder zijn source wordt getrokken. Zo schakelt hij de +kant van een belasting, en dat heet hogezijdeschakelen.

Hij zit in een TO-220-behuizing met een metalen lipje. Met de opdruk naar je toe en de pootjes omlaag zijn de pootjes gate, drain en source. Het metalen lipje zit aan de drain.

Sluit de source aan op + en zet de belasting van de drain naar aarde. Een weerstand van de gate naar de source houdt hem uit. Trek de gate ongeveer 10 V lager om hem aan te zetten.

Een pin van een board kan dat niet zelf als de voeding hoger is dan de eigen spanning van het board. Gebruik een kleine N-kanaal-MOSFET of een NPN-transistor om de gate omlaag te trekken.
