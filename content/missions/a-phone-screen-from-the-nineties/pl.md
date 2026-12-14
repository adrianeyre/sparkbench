## title

Ekran telefonu z lat dziewięćdziesiątych

## summary

Wyświetlacz Nokia 5110 jest malutki, szary i bardzo tani. Działa na 3,3 V, więc zasil go z pinu 3,3 V płytki i pokaż tytuł.

## complete

Stary ekran telefonu działa. Ma 84 punkty w poziomie i 48 w pionie i działa tylko na 3,3 V. Jego pin podświetlenia to dioda LED, więc dzieli te same 3,3 V.

## step:add-power

Płytka ma Program w **C**, który wypisuje tytuł. Zaznacz płytkę, żeby go przeczytać.

Dodaj wyświetlacz **Nokia 5110**. Podłącz **GND** do **GND**. Podłącz **VCC** i **LIGHT** do pinu **3V3** płytki, nie do **5V**. Potem pięć przewodów sygnałowych. **SCK** idzie do **D13**, a **MOSI** do **D11**. **CS** idzie do **D4**, **DC** do **D5**, a **RES** do **D3**.

## step:run-it

Naciśnij **Uruchom**. Pojawia się tytuł z kreską pod spodem.

## tip:run-it

Naciśnij **Uruchom** i patrz na ekran.

## hint:needs-screen

Przeciągnij wyświetlacz **Nokia 5110** z szuflady **Części**.

## hint:screen-not-powered

Wyświetlacz potrzebuje **GND** na **GND** oraz **VCC** i **LIGHT** razem na **3V3**.

## hint:screen-not-wired

Sprawdź pięć przewodów sygnałowych: **SCK** do **D13**, **MOSI** do **D11**, **CS** do **D4**, **DC** do **D5** i **RES** do **D3**.

## hint:screen-blank

Wyświetlacz nie pokazuje jeszcze tytułu. Potrzebuje **3V3**, a nie **5V**, więc sprawdź jego przewody zasilania. Potem naciśnij **Uruchom**.

## deeper:voltage

Układ 5110 jest zrobiony na 3,3 V. Przy 5 V może się uszkodzić. Ta płytka daje 5 V także na pinach sygnałowych, co prawdziwi konstruktorzy rozwiązują rezystorami obniżającymi sygnał. Symulator jest łaskawszy niż prawdziwy świat.
