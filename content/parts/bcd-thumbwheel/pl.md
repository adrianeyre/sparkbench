<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Przełącznik kodowy BCD** pokazuje cyfrę od 0 do 9. Kliknij + lub −, żeby ją zmienić. Jego cztery piny podają cyfrę jako liczbę dwójkową: pin 1, pin 2, pin 4 i pin 8.

Każdy włączony bit łączy swój pin ze wspólnym pinem C. Podłącz C do GND i użyj INPUT_PULLUP, a włączony bit odczytasz jako LOW.

Dodaj wartości pinów, które czytają LOW, a dostaniesz cyfrę. Dla 6 stan LOW mają piny 2 i 4.
