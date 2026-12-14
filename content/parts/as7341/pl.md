<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341** to spektralny czujnik koloru. Zamiast tylko czerwonego, zielonego i niebieskiego dzieli światło na osiem wąskich pasm barw, od fioletu (415 nm) do ciemnej czerwieni (680 nm), a do tego mierzy światło białe i bliską podczerwień: razem jedenaście kanałów. Odczytuje kolor tego, co jest przed nim.

Płytka ma siedem pinów: VIN, 3Vo, GND, SCL, SDA, INT i GPIO. Dzięki stabilizatorowi działa z 3,3 V albo 5 V i odpowiada pod adresem I2C 0x39. Układ ma sześć przetworników, więc płytka czyta najpierw F1 do F4, a potem F5 do F8, przełączając je w środku układu.

Nadaje się do dopasowywania kolorów, sprawdzania lamp do roślin i prostych spektrometrów.
