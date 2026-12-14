## title

Wybierz czujnik dźwięku

## summary

Moduł czujnika dźwięku podnosi swoje wyjście, gdy usłyszy głośny hałas. Użyj go, żeby dioda LED błysnęła po klaśnięciu.

## complete

Twoje światło na klaśnięcie działa. Mikrofon modułu nasłuchuje, a OUT przechodzi w stan wysoki, gdy dźwięk przekroczy jego poziom. Dioda świeci, dopóki OUT jest wysokie. Czujnik stuknięcia jest zbudowany, żeby słyszeć stukanie w powierzchnię, i zamiast tego ściąga swoje wyjście w dół, więc jego dioda działałaby odwrotnie.

## step:add-module

Dodaj moduł **czujnika dźwięku**. Pasuje **Czujnik dźwięku** albo **Duży moduł czujnika dźwięku**. Jego VCC idzie obok czerwonego przewodu, GND obok czarnego przewodu, a OUT obok rezystora 330 Ω. Naciśnij **Uruchom**. W pokoju jest cicho, więc dioda pozostaje ciemna.

## step:clap

Zaznacz moduł i zmniejsz **Cisza** do 10 %, jakby ktoś klasnął. Dioda zapala się.

## tip:clap

Zaznacz moduł, a potem przesuń **Cisza** w dół, gdy obwód działa.

## hint:needs-module

Przeciągnij moduł **czujnika dźwięku** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:vcc-not-to-plus

VCC modułu musi być w tej samej kolumnie co czerwony przewód.

## hint:gnd-not-to-minus

GND modułu musi być w tej samej kolumnie co czarny przewód.

## hint:out-not-to-led

OUT modułu musi być w tej samej kolumnie co rezystor 330 Ω.

## hint:led-dark

Dioda świeci, ale w pokoju jest cicho. Sprawdź, czy OUT nie jest połączone z czerwonym przewodem.

## hint:led-lit-early

Dioda świeci, ale w pokoju jest cicho. Sprawdź, czy OUT nie jest połączone z czerwonym przewodem.

## hint:led-lit

Prąd diody nie jest jeszcze dobry.

## hint:too-quiet

Dioda jest nadal ciemna. Zaznacz moduł i zmniejsz **Cisza** do 10 %.

## deeper:sensitivity-dial

Prawdziwy moduł dźwiękowy ma małe pokrętełko, które ustawia, jak głośny musi być dźwięk. Tutaj bodziec **Cisza** oznacza poziom dźwięku: mała cisza znaczy głośny hałas. Czujnik dźwięku przełącza się przy 40 %, duży przy 60 %, a czujnik stuknięcia przy 20 %.
