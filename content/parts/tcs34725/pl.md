<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725** to czujnik koloru. Za jego maleńkim okienkiem są fotodiody z filtrami czerwonym, zielonym i niebieskim oraz jedna bez filtra (przezroczysta). Zlicza światło, które dostaje każda, i wysyła cztery liczby do płytki przez I2C pod adresem 0x29.

Siedzi na małej płytce z białą diodą LED obok czujnika. Dioda oświetla to, co trzymasz przed nim, więc kolory odczytują się tak samo w ciemnym pudełku; ściągnij pin diody w dół, żeby ją wyłączyć. Możesz ustawić wzmocnienie (1×, 4×, 16× lub 60×) i czas zbierania światła (od 2,4 ms do 614 ms). Jego pin INT może przejść w stan niski, gdy światło wyjdzie poza ustawiony zakres.

Nadaje się do sortowników kolorów, gier w dopasowywanie kolorów i lamp, które kopiują kolor karty.
