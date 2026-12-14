## title

Ramka na dużym OLED-zie

## summary

OLED 1,3 cala wygląda jak małe, ale ma w środku inny układ. Podłącz go i narysuj ramkę, koło i napis.

## complete

Obraz jest na środku. Wyświetlacz ma układ SH1106, więc Program używa biblioteki SH1106. Starsza biblioteka narysowałaby ten sam obraz trochę przesunięty na bok.

## step:add-oled

Płytka ma Program w **C**, który rysuje ramkę i koło. Zaznacz płytkę, żeby go przeczytać.

Dodaj **Wyświetlacz OLED 1,3" (SH1106)**. Podłącz **GND** do **GND**, **VCC** do **5V**, **SDA** do **A4** i **SCL** do **A5**.

## step:run-it

Naciśnij **Uruchom**. Ramka pasuje do ekranu, a koło i słowo **SH1106** są na środku.

## tip:run-it

Wciśnij **Uruchom** i patrz na OLED.

## hint:needs-oled

Przeciągnij **Wyświetlacz OLED 1,3" (SH1106)** z szuflady **Części**.

## hint:oled-not-wired

OLED potrzebuje czterech przewodów: **GND** do **GND**, **VCC** do **5V**, **SDA** do **A4** i **SCL** do **A5**.

## hint:oled-blank

Ekran nie pokazuje jeszcze napisu. Sprawdź, czy **SDA** i **SCL** nie są zamienione, a potem naciśnij **Uruchom**.

## deeper:chips

Układ SSD1306 ma 128 kolumn pamięci. SH1106 ma 132, a ekran pokazuje środkowe 128. Program dla złego układu zaczyna dwie kolumny za wcześnie, więc obraz się przesuwa. Dlatego Program podaje nazwę swojego układu.
