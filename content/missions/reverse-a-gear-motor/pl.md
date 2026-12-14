## title

Odwróć silnik z przekładnią

## summary

Układ z mostkiem H, taki jak SN754410 lub L293D, pozwala silnikowi obracać się w obie strony. Dwa przełączniki wybierają kierunek do przodu lub do tyłu.

## complete

Układ zamienia za ciebie dwa przyłącza silnika. Jeden przełącznik wysyła prąd przez silnik w jedną stronę, a drugi w drugą. Układ z mostkiem H, taki jak SN754410 lub L293D, to sposób, w jaki większość zabawkowych samochodzików i robotów jeździ do tyłu.

## step:add-driver

Dodaj **układ sterownika z mostkiem H**. **SN754410** to dobry początek; **L293D** jest w środku taki sam. Umieść go w poprzek środkowej szczeliny. Jego piny 1, 8 i 16 idą przy czerwonym przewodzie, a pin 4 przy czarnym. Piny 2 i 7 idą do dwóch przełączników.

## step:add-motor

Dodaj **silnik z przekładnią** między pinami 3 i 6 układu. Naciśnij **Uruchom**, zaznacz lewy przełącznik i zaznacz pole **Włącz przełącznik**: silnik kręci się do przodu.

## step:go-backwards

Wyłącz lewy przełącznik. Zaznacz prawy przełącznik i zaznacz pole **Włącz przełącznik**. Prąd przez silnik płynie w drugą stronę, więc kręci się do tyłu.

## tip:go-backwards

Wyłącz lewy przełącznik, potem zaznacz prawy przełącznik i zaznacz pole **Włącz przełącznik**.

## hint:needs-driver

Przeciągnij **SN754410** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:enable-not-high

Pin 1 (pin enable) musi być w tej samej kolumnie co czerwony przewód.

## hint:power-not-high

Pin 16 musi być w tej samej kolumnie co czerwony przewód.

## hint:ground-not-low

Pin 4 musi być w tej samej kolumnie co czarny przewód.

## hint:input-not-on-button

Pin 2 musi być w tej samej kolumnie co lewy przełącznik.

## hint:needs-motor

Przeciągnij **silnik z przekładnią** z szuflady **Części**.

## hint:motor-not-on-out1

Nóżka + silnika musi być w tej samej kolumnie co pin 3 układu.

## hint:motor-not-on-out2

Nóżka − silnika musi być w tej samej kolumnie co pin 6 układu.

## hint:forward-current

Silnik nie dostaje jeszcze właściwego prądu.

## hint:motor-still

Silnik się nie kręci. Zaznacz lewy przełącznik i zaznacz pole **Włącz przełącznik**.

## hint:backward-volts

Silnik jeszcze nie kręci się do tyłu.

## hint:wrong-way

Silnik nadal kręci się do przodu. Wyłącz lewy i włącz prawy.

## deeper:the-h

Układ ma cztery przełączniki wokół silnika, narysowane jak litera H. Zamknij lewy górny i prawy dolny, a prąd płynie przez silnik w jedną stronę. Zamknij drugą parę, a popłynie w drugą.

## deeper:two-chips

L293D i SN754410 mają te same piny. SN754410 wytrzymuje trochę więcej prądu i traci trochę mniej napięcia. Możesz więc wymienić jeden na drugi.
