<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **W5500-module** geeft een board bekabeld **Ethernet**. De W5500-chip doet het moeilijke netwerkwerk zelf; het board praat met hem via **SPI** (SCK, MOSI, MISO en de chipselectie **SCS**), dus elke module op de bus heeft een eigen CS-pin nodig. Hier verbindt zijn kabel hem met het **nepnetwerk**, waar een programma om een adres kan vragen en webverzoeken kan sturen die je browser nooit verlaten.

De chip werkt op **3,3 V**: voed hem via de **3.3V**-pin, of via **5V**, die zijn eigen spanningsregelaar omlaag brengt. Zet nooit 5 V op de 3.3V-pin. Zijn signaalpinnen kunnen prima tegen een board van 5 V. Hij gebruikt ongeveer 100 mA, meer dan veel onderdelen.

Trek met **Ethernetkabel ingeplugd** de kabel eruit: de verbinding valt weg en verzoeken mislukken. Hij past bij weerstations, dataloggers en huisbesturingen die op een router zijn aangesloten.
