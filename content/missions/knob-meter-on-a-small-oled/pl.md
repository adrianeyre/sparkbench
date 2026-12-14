## title

Miernik z pokrętłem na małym OLED-zie

## summary

Pokrętło ustawia liczbę od 0 do 1023. Pokaż ją na wąskim wyświetlaczu OLED, który ma tylko 32 punkty wysokości, z paskiem, który wypełnia się odpowiednio.

## complete

Mały ekran podąża za pokrętłem. Zadziałałby każdy OLED z takim okablowaniem: wszystkie mają te same cztery przewody, zasilanie, masę, SCL i SDA, a Program wybiera rozmiar ekranu.

## step:add-oled

Płytka ma Program w **C**, a pokrętło jest już podłączone do **A0**. Zaznacz płytkę, żeby przeczytać Program.

Dodaj **wyświetlacz OLED (128×32)**. Pasuje każdy mały OLED z szuflady **Części**, ale użyj tego. Połącz **GND** z **GND**, **VCC** z **5V**, **SDA** z **A4** i **SCL** z **A5**.

## step:turn-it

Naciśnij **Uruchom**. Liczba i pasek podążają za pokrętłem. Przekręć pokrętło do końca: pasek wypełnia ekran.

## tip:turn-it

Naciśnij **Uruchom**, a potem przekręć pokrętło w górę.

## hint:needs-oled

Przeciągnij **wyświetlacz OLED (128×32)** z szuflady **Części**.

## hint:oled-not-wired

OLED potrzebuje czterech przewodów: **GND** do **GND**, **VCC** do **5V**, **SDA** do **A4** i **SCL** do **A5**.

## hint:oled-blank

Ekran jeszcze nic nie pokazuje. Sprawdź, czy **SDA** i **SCL** nie są zamienione, a potem naciśnij **Uruchom**.

## deeper:sizes

OLED 128×32 ma 128 punktów wszerz i 32 na wysokość: połowę wysokości popularnego 128×64. Używa tego samego układu i tych samych czterech przewodów. Zmienia się tylko Program: jest w nim 32 zamiast 64.
