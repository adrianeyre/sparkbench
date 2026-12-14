<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESC** (elektroniczny regulator prędkości) napędza silnik bezszczotkowy z baterii.

Przyjmuje impulsy serwa, więc użyj biblioteki Servo. Impuls 1 ms to stop, a 2 ms to pełna prędkość.

Po włączeniu zasilania gra trzy rosnące dźwięki. Potem czeka na impuls stopu, zanim zacznie działać. Nazywa się to uzbrajaniem. Jeśli najpierw zobaczy pełną prędkość, pika i zostaje wyłączony.

Jego przewód 5V to BEC: zasilanie 5 V, które może zasilać twoją płytkę.
