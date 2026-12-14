## title

Odczytaj joystick

## summary

Joystick na kciuk to dwa potencjometry i przycisk. Płytka odczytuje, gdzie jest drążek.

## complete

Płytka odczytała twój drążek. W spoczynku każda oś jest blisko środka, około 512. Wychylony do końca w jedną stronę odczytuje około 1023. Drążek to dwa potencjometry, jeden na lewo i prawo, a drugi na górę i dół. Wciśnięcie drążka to przycisk.

## step:add-stick

**Płytka z mikrokontrolerem** z czerwoną i zieloną diodą LED jest na płytce. Dodaj **joystick**. Połącz jego piny VRx i VRy z pinami A0 i A1 płytki, a jego pin SW z pinem 2. Połącz jego pin **+5V** z pinem 5V płytki, a jego pin GND z czarnym przewodem.

## step:press-stick

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Płytka wypisuje X i Y, oba blisko 512. Zaznacz joystick i użyj **Wciśnij i przytrzymaj**. Płytka dopisuje słowo „pressed”.

## tip:press-stick

Naciśnij **Uruchom**. Otwórz **Monitor szeregowy**. Wciśnij drążek.

## hint:needs-stick

Przeciągnij **joystick** z szuflady **Części** na stanowisko.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vrx-not-on-a0

VRx joysticka musi być połączony z pinem A0 płytki.

## hint:vry-not-on-a1

VRy joysticka musi być połączony z pinem A1 płytki.

## hint:sw-not-on-pin

SW joysticka musi być połączony z pinem 2 płytki.

## hint:vcc-not-on-5v

Pin +5V joysticka musi być połączony z pinem 5V płytki.

## hint:gnd-not-to-minus

Pin GND joysticka musi być połączony z czarnym przewodem.

## hint:press-not-seen

Płytka nie zauważyła wciśnięcia. Naciśnij **Uruchom**, potem zaznacz joystick i użyj **Wciśnij i przytrzymaj**. Sprawdź pięć przewodów.

## deeper:two-pots

Każda oś to potencjometr 10 kΩ z drążkiem na suwaku. Gdy drążek jest w środku, suwak jest w połowie napięcia zasilania, więc płytka odczytuje około 512 z 1023. Wychyl drążek w jedną stronę, a napięcie rośnie. Wychyl w drugą, a spada.
