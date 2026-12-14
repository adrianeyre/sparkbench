<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **LCD-keypadshield** is een shield met een tekst-lcd van 16x2 en vijf knoppen: SELECT, LEFT, UP, DOWN en RIGHT. Het past bovenop een Uno- of Mega-achtig board, dus je krijgt een scherm en een menutoetsenbord zonder ook maar één draad.

Het lcd gebruikt de pinnen 8 (RS), 9 (E) en 4 tot 7 (D4 tot D7), dus in C schrijf je `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Een kleine instelpotmeter regelt het contrast.

Alle vijf knoppen delen één pin, A0. Elke knop verbindt A0 met aarde op een ander punt in een ketting van weerstanden (een weerstandsladder), dus elke knop geeft een andere spanning. `analogRead(A0)` leest ongeveer 0 voor RIGHT, 145 voor UP, 329 voor DOWN, 505 voor LEFT, 741 voor SELECT en 1023 voor geen enkele. Je programma kijkt in welk bereik het getal valt.
