<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD** to czujnik światła ultrafioletowego. Jego fotodioda jest zrobiona z azotku galu, który reaguje tylko na światło UV-A i UV-B (od około 240 do 370 nm), więc zwykłe lampy i widzialne światło słoneczne go nie oszukają. Wzmacniacz operacyjny na płytce zamienia jego maleńki prąd w napięcie.

Płytka ma trzy piny: GND, VCC i OUT. Działa od 2,5 V do 5 V. OUT daje około **0,1 V na każdy stopień indeksu UV**, więc odczyt 0,5 V oznacza indeks UV 5. Płytka odczytuje go przez `analogRead`; nie trzeba uczyć się żadnej biblioteki.

Nadaje się do mierników indeksu UV, przypominaczy o kremie z filtrem i stacji pogodowych.
