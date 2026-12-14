<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czujnik TDS** mierzy całkowitą ilość rozpuszczonych substancji: ile soli, minerałów i innych rzeczy jest rozpuszczone w wodzie, w częściach na milion (ppm). Woda z kranu ma często 100–300 ppm, deszczówka prawie 0.

Dwupinowa sonda idzie do wody, a jej kabel wpina się do małej płytki z trzema pinami: A (sygnał), + (3,3–5,5 V) i −. A rośnie od 0 V do około 2,3 V dla 0 do 1000 ppm, wzdłuż krzywej trzeciego stopnia płytki: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Ciepła woda lepiej przewodzi, więc odczyt rośnie o około 2 % na każdy °C powyżej 25 °C; Program poprawia to, dzieląc napięcie przez 1 + 0,02 × (temperatura − 25).

Ustaw **Rozpuszczone substancje (TDS)** i **Temperaturę** wody podczas Uruchomienia.
