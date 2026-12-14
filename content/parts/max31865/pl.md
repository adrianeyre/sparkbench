<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865** odczytuje sondę **PT100**: cienki drucik z platyny, którego opór wynosi 100 Ω przy 0 °C i rośnie o około 0,39 Ω na każdy stopień. Układ przepuszcza przez sondę mały prąd i porównuje ją z dokładnym rezystorem odniesienia 430 Ω, a potem wysyła ten stosunek przez SPI jako 15-bitową liczbę. To daje dokładność do ułamka stopnia, od −200 do 550 °C.

Płytka ma VIN, GND, 3V3 (wyjście własnego stabilizatora), CLK, SDO, SDI i CS oraz DRDY, który przechodzi w stan niski, gdy odczyt jest gotowy. Sonda wchodzi do zielonego zacisku śrubowego dwoma, trzema albo czterema przewodami: powiedz bibliotece, iloma. Jeden pomiar trwa około 60 ms. Gdy sonda się odłączy, mówi o tym rejestr błędów.

Nadaje się do dokładnych termometrów do warzenia, gotowania, piekarników i doświadczeń naukowych.
