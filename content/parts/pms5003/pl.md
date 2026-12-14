<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003** liczy cząstki w powietrzu. Mały wentylator wciąga powietrze przez jego metalowe pudełko obok lasera, a czujnik światła liczy błyski, gdy przelatują drobinki kurzu, dymu i pyłku. Z tych zliczeń oblicza PM1.0, PM2.5 i PM10: masę cząstek mniejszych niż 1, 2,5 i 10 tysięcznych części milimetra w każdym metrze sześciennym (µg/m³).

Wysyła 32-bajtową wiadomość przez port szeregowy z prędkością 9600 bodów raz na sekundę (tryb aktywny) albo na żądanie (tryb pasywny). Jego wentylator potrzebuje 5 V, ale piny szeregowe używają 3,3 V. SET w stanie niskim go usypia; RESET w stanie niskim uruchamia go od nowa. Po włączeniu albo obudzeniu wentylator potrzebuje około 30 sekund, żeby się ustabilizować, zanim odczyty będą poprawne.

Nadaje się do monitorów jakości powietrza, które ostrzegają przed dymem, pyłkami albo spalinami.
