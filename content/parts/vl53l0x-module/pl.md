<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X** to laserowy czujnik odległości. Wysyła impuls niewidzialnego światła laserowego podczerwonego i mierzy, ile czasu zajmuje mu powrót: jego czas przelotu. Daje to odległość w milimetrach, od kilku centymetrów do około 2 m, i nie przeszkadza mu kolor celu.

Siedzi na małej płytce z sześciopinowym złączem: VIN, GND, SCL, SDA, GPIO1 i XSHUT. Działa od 3,3 V lub 5 V i odpowiada pod adresem I2C 0x29. Przytrzymaj XSHUT w stanie niskim, a się wyłączy; tak nadajesz dwóm czujnikom różne adresy: jeden trzymasz wyłączony, zmieniasz adres drugiego, a potem pozwalasz pierwszemu wystartować. GPIO1 przechodzi w stan niski, gdy odczyt jest gotowy.

Każdy odczyt trwa domyślnie około 33 ms; dłuższy budżet czasowy daje stabilniejsze odczyty. Nadaje się do wykrywania przeszkód przez roboty, wykrywania dłoni i dokładnego mierzenia krótkich odległości.
