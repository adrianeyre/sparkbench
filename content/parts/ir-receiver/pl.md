<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Odbiornik IR** wychwytuje niewidzialne światło podczerwone (IR) z pilota. Nasłuchuje tylko światła migającego 38 000 razy na sekundę (38 kHz), więc słońce i lampy go nie oszukają. Usuwa to migotanie i daje tylko wzór impulsów.

To mała czarna kopułka na trzech nóżkach. Gdy kopułka jest zwrócona ku Tobie, nóżki to OUT, GND i VCC, w tej kolejności. Działa od 2,7 V do 5,5 V. OUT jest w stanie WYSOKIM i przechodzi w NISKI na czas trwania każdego impulsu, więc jest **aktywny w stanie niskim**.

Pilot wysyła **komunikat IR** w kodzie NEC. Zaczyna się od 9-milisekundowego impulsu i 4,5-milisekundowej przerwy. Potem idzie 32 bity: adres, adres odwrócony, polecenie i polecenie odwrócone. Krótkie przerwy między impulsami oznaczają 0, a długie 1. Gdy klawisz jest przytrzymany, pilot wysyła krótki kod powtarzania.

Na Stanowisku każdy niezasłonięty odbiornik IR słyszy każdy komunikat IR, więc nie musisz niczego celować. Zaznacz jego Ustawienie **Zasłonięty**, żeby położyć na nim dłoń: wtedy nic nie słyszy.

Użyj go do sterowania lampami, robotami i menu pilotem albo do wysyłania komunikatów z jednej płytki do drugiej diodą podczerwieni.
