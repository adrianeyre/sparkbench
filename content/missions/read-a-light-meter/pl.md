## title

Odczytaj miernik światła

## summary

Miernik światła BH1750 mówi płytce, jak jest jasno, w luksach, po dwóch przewodach. Zrób z nim lampkę nocną.

## complete

Twój miernik światła działa. BH1750 mierzy światło i wysyła liczbę do płytki przez I2C, używając pinów SDA i SCL. Płytka wypisuje luksy. Gdy światło spada poniżej 50 lx, Program płytki zapala diodę LED, jak lampka nocna.

## step:add-meter

Dodaj miernik światła **BH1750**. Jego pin VCC idzie do pinu **5V** płytki, a pin GND przy czarnym przewodzie. Jego SDA idzie do **A4** płytki, a SCL do **A5**. Płytka już wykonuje swój Program.

## step:read-light

Naciśnij **Uruchom**. Płytka wypisuje poziom światła. Potem zaznacz miernik i zmniejsz **Natężenie światła** do 20 lx. Dioda LED się zapala.

## tip:read-light

Naciśnij **Uruchom**, potem zaznacz miernik i przesuń **Natężenie światła** w dół.

## hint:needs-meter

Przeciągnij **BH1750** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vcc-not-to-5v

VCC miernika musi być w tej samej kolumnie co pin **5V** płytki.

## hint:gnd-not-to-minus

GND miernika musi być w tej samej kolumnie co czarny przewód.

## hint:sda-not-on-a4

SDA miernika musi być w tej samej kolumnie co pin **A4** płytki.

## hint:scl-not-on-a5

SCL miernika musi być w tej samej kolumnie co pin **A5** płytki.

## hint:no-reading

Płytka nie wypisała żadnego odczytu światła. Naciśnij **Uruchom** i sprawdź cztery przewody od miernika.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:light-still-bright

Dioda LED jest ciemna. Zaznacz miernik i zmniejsz **Natężenie światła** poniżej 50 lx, gdy Obwód działa.

## deeper:lux-scale

Luks mierzy, ile światła pada na powierzchnię. Ciemny pokój ma około 1 lx, salon około 100 lx, biuro około 500 lx, a jasne słońce ponad 50 000 lx. LDR daje tylko zmieniającą się rezystancję, ale BH1750 podaje liczbę w prawdziwych jednostkach, przeliczoną w układzie.
