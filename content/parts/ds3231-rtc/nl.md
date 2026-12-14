<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DS3231** is een nauwkeurige realtimeklok. Net als de DS1307 houdt hij datum en tijd bij en vertelt die via I2C op adres 0x68 aan een bord, en een CR2032-knoopcel houdt hem aan het tellen als de stroom uit is. Zijn kristal zit in de chip en wordt nauwkeurig gehouden als de temperatuur verandert, dus hij loopt maar ongeveer een minuut per jaar uit.

Hij heeft ook een thermometer, afgelezen in kwartgraden, en twee alarmen. Als de tijd van een alarm komt, gaat zijn INT/SQW-pin LOW tot het programma hem wist, wat een bord kan wekken of een zoemer kan starten. Anders ingesteld geeft dezelfde pin een blokgolf. De 32K-pin geeft een vaste 32,768 kHz.

Hij werkt op 3,3 V of 5 V. Zonder zijn cel vergeet hij de tijd bij een stroomuitval en zegt dat ook: `lostPower()` is waar tot een programma de tijd weer instelt.

Hij is geschikt voor nauwkeurige klokken, wekkers en loggers die elke meting van een tijdstempel voorzien.
