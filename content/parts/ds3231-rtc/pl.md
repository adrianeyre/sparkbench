<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231** to precyzyjny zegar czasu rzeczywistego. Tak jak DS1307, przechowuje datę i godzinę i podaje je płytce przez I2C pod adresem 0x68, a bateria pastylkowa CR2032 pozwala mu liczyć dalej przy wyłączonym zasilaniu. Jego kwarc jest w środku układu i jest korygowany przy zmianach temperatury, więc rozjeżdża się tylko o minutę czy tak na rok.

Ma też termometr, odczytywany co ćwierć stopnia, oraz dwa alarmy. Gdy nadejdzie czas alarmu, jego pin INT/SQW przechodzi w stan LOW aż do skasowania przez Program, co może obudzić płytkę albo włączyć brzęczyk. Ustawiony inaczej, ten sam pin daje przebieg prostokątny. Pin 32K daje stałe 32,768 kHz.

Działa od 3,3 V lub 5 V. Bez baterii zapomina czas przy utracie zasilania i informuje o tym: `lostPower()` jest prawdziwe, dopóki Program znowu nie ustawi czasu.

Nadaje się do dokładnych zegarów, budzików i rejestratorów, które znakują każdy odczyt czasem.
