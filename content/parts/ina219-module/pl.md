<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219** mierzy prąd i napięcie i wysyła oba do płytki przez I2C. Prąd wpływa przez **VIN+**, przechodzi przez rezystor bocznikowy 0,1 Ω i wypływa przez **VIN−**. Układ mierzy maleńkie napięcie na boczniku i oblicza z niego prąd.

Mierzy też napięcie na VIN−, więc potrafi obliczyć także moc. Odczytuje do 3,2 A i 26 V. Zworki lutownicze ustawiają jego adres na 0x40, 0x41, 0x44 lub 0x45.

Używa się go, żeby zobaczyć, ile pobiera silnik, taśma LED albo panel słoneczny, oraz w monitorach akumulatorów.
