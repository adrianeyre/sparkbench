<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TF-Luna** is een kleine lidar: hij stuurt pulsen onzichtbaar infraroodlicht en meet hoe lang ze erover doen om terug te komen, zo meet hij afstanden van **0,2 tot 8 m**, 100 keer per seconde. Hij meldt ook hoe sterk de weerkaatsing was en zijn eigen temperatuur.

Zijn kabel met zes draden heeft 5V, RXD/SDA, TXD/SCL, GND, CONFIG en MUX. Hij werkt op 3,7 V tot 5,2 V, maar zijn signaallijnen zijn 3,3 V. Met CONFIG open stuurt hij een frame van 9 bytes op TXD op 115200 baud (het begint met 0x59 0x59). Met CONFIG aan GND wordt hij in plaats daarvan een I2C-apparaat op adres 0x10; hij heeft geen eigen pull-ups, dus de bus heeft ze nodig.

Hij past bij parkeersensoren, drones die hun hoogte vasthouden en robots die een kamer in kaart brengen. Op een robot in de Arena meet hij de echte afstand vooruit.
