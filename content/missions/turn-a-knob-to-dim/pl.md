## title

Kręć pokrętłem, żeby ściemniać

## summary

Enkoder obrotowy kręci się w kółko z kliknięciem na każdym kroku. Płytka liczy kliknięcia i ściemnia diodę LED.

## complete

Przekręciłeś pokrętło o trzy kliknięcia, a płytka naliczyła 3. Enkoder obrotowy wysyła dwa sygnały impulsowe, CLK i DT. Kolejność, w jakiej się zmieniają, mówi płytce, w którą stronę kręcisz, a każde kliknięcie to jedno zliczenie.

## step:add-encoder

Na płytce jest **mikrokontroler** z żółtą diodą LED. Dodaj **enkoder obrotowy**. Połącz jego piny CLK, DT i SW z pinami 2, 3 i 4 płytki. Połącz jego pin **+** z pinem 5V płytki, a pin GND z czarnym przewodem.

## step:turn-knob

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Przekręć pokrętło o trzy kliknięcia. Płytka wypisze „Brightness: 3”, a dioda LED zaświeci jaśniej.

## tip:turn-knob

Naciśnij **Uruchom**. Otwórz **Monitor szeregowy**. Przekręć pokrętło o trzy kliknięcia.

## hint:needs-encoder

Przeciągnij **enkoder obrotowy** z szuflady **Części** na **Stanowisko**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:clk-not-on-pin

CLK enkodera musi być połączone z pinem 2 płytki.

## hint:dt-not-on-pin

DT enkodera musi być połączone z pinem 3 płytki.

## hint:sw-not-on-pin

SW enkodera musi być połączone z pinem 4 płytki.

## hint:vcc-not-on-5v

Pin + enkodera musi być połączony z pinem 5V płytki.

## hint:gnd-not-to-minus

Pin GND enkodera musi być połączony z czarnym przewodem.

## hint:turn-not-seen

Płytka nie naliczyła trzech kliknięć. Naciśnij **Uruchom**, potem zaznacz enkoder i przekręć pokrętło. Sprawdź pięć przewodów.

## deeper:quadrature

Enkoder ma w środku dwa przełączniki, które otwierają i zamykają się z przesunięciem o ćwierć obrotu. Kręć w jedną stronę, a CLK zmienia się przed DT. Kręć w drugą, a najpierw zmienia się DT. Płytka musi tylko zobaczyć, który był pierwszy. To się nazywa **kwadratura**. W odróżnieniu od potencjometru enkoder nie ma ogranicznika ani stałego położenia: raportuje tylko, o ile się przesunął.
