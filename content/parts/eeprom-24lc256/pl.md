<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256** to pamięć EEPROM: przechowuje 32 KB danych, czyli 32 768 bajtów, nawet bez zasilania. Płytka zapisuje i odczytuje ją przez I2C, używając dwubajtowego adresu dla każdego bajtu.

Zapisuje stronami po 64 bajty. Zapis, który wychodzi poza koniec strony, zawija się na początek tej samej strony. Po każdym zapisie układ jest zajęty do 5 ms i nie odpowiada na magistrali, więc program musi poczekać albo zapytać ponownie.

**A0**, **A1** i **A2** ustalają jego adres od 0x50 do 0x57. Gdy **WP** jest w stanie HIGH, ignoruje zapisy. Działa od 2,5 V do 5,5 V, a każdy bajt można zapisać około miliona razy.

Służy do zachowania ustawień, rekordów w grach i zapisanych odczytów po utracie zasilania.
