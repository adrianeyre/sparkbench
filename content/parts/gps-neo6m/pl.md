<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł GPS NEO-6M** wylicza, gdzie jest, z sygnałów satelitów nad głową. Raz na sekundę wysyła to, co wie, jako wiersze tekstu zwane zdaniami NMEA, przez łącze szeregowe 9600 baud: czas, datę, szerokość i długość geograficzną oraz liczbę widocznych satelitów. Każde zdanie zaczyna się od `$` i kończy sumą kontrolną, na przykład `$GPRMC,093000.00,A,5130.04200,N,…`.

Siedzi na małej płytce z kwadratową, płaską beżową anteną, która musi być zwrócona ku niebu. Połącz jego TX z RX płytki (a jego RX z TX płytki, jeśli chcesz wysyłać mu ustawienia) i połącz masy. Biblioteka, taka jak TinyGPS++ w C albo micropyGPS w Pythonie, czyta zdania za ciebie.

W symulatorze wybierasz, gdzie jest, Bodźcami **Szerokość geograficzna** i **Długość geograficzna** oraz liczbą widocznych satelitów. Dopóki **Pozycja z satelitów** nie jest włączony (i nie widzi co najmniej trzech), wysyła czas, ale bez położenia, tak jak prawdziwy wewnątrz budynku.

Nadaje się do lokalizatorów, map, prędkościomierzy i zegarów, które same się nastawiają według satelitów.
