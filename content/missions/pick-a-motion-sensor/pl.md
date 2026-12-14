## title

Wybierz czujnik ruchu

## summary

Moduł PIR lub mini PIR podnosi swoje wyjście, gdy w pobliżu rusza się coś ciepłego. Zapal za jego pomocą diodę LED.

## complete

Twoje światło z czujnikiem ruchu działa. Gdy nic się nie rusza, pin OUT modułu zostaje w stanie niskim. Gdy ktoś wejdzie w zasięg, OUT przechodzi w stan wysoki i dioda LED się zapala. PIR wyczuwa ciepło poruszającego się ciała.

## step:add-module

Dodaj moduł **czujnika ruchu**. Nadadzą się **Czujnik ruchu PIR** albo **Mały czujnik PIR**. Jego VCC idzie przy czerwonym przewodzie, GND przy czarnym przewodzie, a OUT przy rezystorze 330 Ω. Naciśnij **Uruchom**. Nikogo nie ma w pobliżu, więc dioda LED pozostaje ciemna.

## step:someone-comes

Zaznacz moduł i zmniejsz **Odległość przeszkody** do 100 cm, jakby ktoś podchodził. Dioda LED się zapala.

## tip:someone-comes

Zaznacz moduł, a potem przesuń **Odległość przeszkody** w dół, gdy obwód działa.

## hint:needs-module

Przeciągnij moduł **czujnika ruchu** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vcc-not-to-plus

VCC modułu musi być w tej samej kolumnie co czerwony przewód.

## hint:gnd-not-to-minus

GND modułu musi być w tej samej kolumnie co czarny przewód.

## hint:out-not-to-led

OUT modułu musi być w tej samej kolumnie co rezystor 330 Ω.

## hint:led-dark

Dioda LED świeci, ale nikogo nie ma w pobliżu. Sprawdź, czy OUT nie jest połączone z czerwonym przewodem.

## hint:led-lit-early

Dioda LED świeci, ale nikogo nie ma w pobliżu. Sprawdź, czy OUT nie jest połączone z czerwonym przewodem.

## hint:led-lit

Prąd diod LED nie jest jeszcze właściwy.

## hint:nobody-near

Dioda LED nadal jest ciemna. Zaznacz moduł i zmniejsz **Odległość przeszkody** do 100 cm.

## deeper:three-kinds

Czujnik PIR (pasywna podczerwień) wypatruje ciepłego ciała poruszającego się w jego polu widzenia. Mini PIR robi to samo w mniejszej obudowie. Moduł radarowy RCWL-0516 jest inny: wysyła fale radiowe i nasłuchuje ruchu w tym, co się odbija, więc widzi przez cienkie ściany i plastik, czego PIR nie potrafi.
