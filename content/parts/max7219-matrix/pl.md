<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ta **matryca LED** ma 64 czerwone diody LED w kwadracie 8 na 8. Układ MAX7219 na płytce zapala je rząd po rzędzie, szybciej, niż oko to zauważy.

Rozmawia przez SPI na DIN, CLK i CS. Jej pin DOUT przekazuje dane do następnego modułu, więc możesz połączyć cztery lub więcej w linię. Połączone moduły mogą przewijać napis z jednego do następnego.

Używa się jej do przewijanych napisów, ikon i prostych gier.
