<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008** to przetwornik analogowo-cyfrowy (ADC) z ośmioma wejściami. Mierzy napięcie na dowolnym ze swoich kanałów, od CH0 do CH7, jako liczbę od 0 do 1023, gdzie 1023 to napięcie na pinie VREF. Wysyła tę liczbę do płytki przez SPI. Dwa kanały można też odczytać jako parę, żeby zmierzyć różnicę między nimi.

To układ z 16 pinami z wcięciem na końcu przy pinie 1. Osiem kanałów biegnie wzdłuż jednego boku. Wzdłuż drugiego są zasilanie (VDD i VREF, potem AGND i DGND) i cztery piny SPI: CLK, DOUT, DIN i CS. Odczyt zaczyna się, gdy CS przejdzie w stan LOW, a na DIN przyjdzie bit startu. Odpowiedź wraca na DOUT, jeden bit na takt zegara.

Daje płytce bez wejść analogowych, takiej jak komputer typu Pi, osiem takich wejść. Używaj go do pokręteł, joysticków i czujników światła albo temperatury. Zasilaj go z 3,3 V przy płytce 3,3 V, żeby DOUT nigdy nie przekroczył tego, co wytrzymują piny płytki.
