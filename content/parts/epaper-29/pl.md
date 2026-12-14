<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Ekran e-papier** wygląda jak zadrukowany papier. Maleńkie czarne i białe ziarenka przesuwają się, gdy ekran się zmienia, a potem zostają na miejscu. Ekran zachowuje obraz nawet bez zasilania.

Ten ma 2,9 cala i 296 na 128 pikseli. Rozmawia przez SPI. Pełne odświeżenie trwa około 2 sekund, a ekran miga na czarno i biało podczas czyszczenia. Odświeżenie częściowe jest szybsze. Gdy pracuje, pin BUSY jest w stanie wysokim. Zanim wyślesz więcej, poczekaj, aż BUSY przejdzie w stan niski.

Używa się go w znakach i tablicach pogodowych, które rzadko się zmieniają.
