## title

Czterocyfrowy stoper

## summary

Odliczaj minuty i sekundy na czterocyfrowym wyświetlaczu z dwukropkiem pośrodku. Ma tylko dwa przewody sygnałowe.

## complete

Stoper odlicza. Te dwa przewody wyglądają jak I2C, ale nim nie są: układ TM1637 ma własny prosty sygnał, więc wystarczą dowolne dwa piny płytki.

## step:add-display

Płytka ma Program w **C**, który liczy sekundy od startu. Zaznacz płytkę, żeby go przeczytać.

Dodaj **czterocyfrowy wyświetlacz TM1637**. Podłącz **GND** do **GND**, **VCC** do **5V**, **CLK** do **D2** i **DIO** do **D3**.

## step:run-it

Naciśnij **Uruchom**. Cyfry odliczają w górę, z dwukropkiem między minutami a sekundami.

## tip:run-it

Naciśnij **Uruchom** i patrz na cyfry.

## hint:needs-display

Przeciągnij **czterocyfrowy wyświetlacz TM1637** z szuflady **Części**.

## hint:display-not-wired

Wyświetlacz potrzebuje czterech przewodów: **GND** do **GND**, **VCC** do **5V**, **CLK** do **D2** i **DIO** do **D3**.

## hint:display-dark

Wyświetlacz jest ciemny. Sprawdź, czy **CLK** i **DIO** nie są zamienione, a potem naciśnij **Uruchom**.

## deeper:segments

Każda cyfra to siedem segmentów plus kropka. Układ utrzymuje za ciebie wszystkie segmenty zapalone, po jednej cyfrze naraz, bardzo szybko. Płytka wysyła tylko od czasu do czasu liczbę. Dwukropek to po prostu jeszcze jeden segment, włączany jednym bitem w liczbie.
