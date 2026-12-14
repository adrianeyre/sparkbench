<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055** to czujnik orientacji bezwzględnej. Jak inne czujniki dziewięcioosiowe ma akcelerometr, żyroskop i kompas, ale ma też mały procesor, który łączy ich odczyty. Dlatego od razu podaje kierunek, przechył i pochylenie w stopniach, bez liczenia na płytce.

Płytka ma dziewięć pinów: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 i PS1. Dzięki stabilizatorowi działa od 3 V do 5 V. Odpowiada pod adresem I2C 0x28 albo 0x29, gdy ADR jest w stanie wysokim. Uruchamia się około dwóch trzecich sekundy; przytrzymanie RST w stanie niskim go resetuje.

Nadaje się do robotów, które muszą wiedzieć, w którą stronę patrzą, gimbali do kamer i czujników ruchu. Na robocie na Arenie odczytuje prawdziwe ułożenie robota.
