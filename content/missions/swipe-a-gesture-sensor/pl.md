## title

Przesuń rękę nad czujnikiem gestów

## summary

APDS-9960 widzi rękę przesuwającą się obok. Płytka zamienia każde przesunięcie w zapaloną diodę LED.

## complete

Twój czujnik gestów działa. APDS-9960 ma cztery maleńkie czujniki światła, które widzą przesuwającą się rękę. Płytka pyta go przez I2C, w którą stronę poszła ręka, wypisuje odpowiedź i zapala tę diodę. Działa na 3,3 V, więc jego VCC łączy się z pinem 3V3 płytki.

## step:add-sensor

Dodaj **czujnik gestów APDS-9960**. Jego VCC idzie do pinu **3V3** płytki, **nie** do pinu 5V, który mógłby go uszkodzić. Jego GND idzie obok czarnego przewodu, SDA do **A4**, a SCL do **A5**.

## step:swipe-left

Naciśnij **Uruchom**. Zaznacz czujnik i naciśnij **Przesuń w lewo**. Płytka wypisuje Left, a żółta dioda zapala się.

## tip:swipe-left

Naciśnij **Uruchom**, a potem zaznacz czujnik i naciśnij **Przesuń w lewo**.

## hint:needs-sensor

Przeciągnij **czujnik gestów APDS-9960** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:vcc-not-to-3v3

VCC czujnika musi być w tej samej kolumnie co pin **3V3** płytki.

## hint:gnd-not-to-minus

GND czujnika musi być w tej samej kolumnie co czarny przewód.

## hint:sda-not-on-a4

SDA czujnika musi być w tej samej kolumnie co pin **A4** płytki.

## hint:scl-not-on-a5

SCL czujnika musi być w tej samej kolumnie co pin **A5** płytki.

## hint:no-swipe

Płytka nie zobaczyła przesunięcia. Naciśnij **Uruchom**, a potem **Przesuń w lewo**.

## hint:left-lit

Prąd żółtej diody nie jest jeszcze dobry.

## hint:no-swipe-seen

Żółta dioda jest ciemna. Naciśnij **Uruchom**, zaznacz czujnik i naciśnij **Przesuń w lewo**.

## deeper:more-than-gestures

APDS-9960 wykonuje cztery zadania. Odczytuje gesty, jak blisko jest ręka, kolor przed nim i światło w pomieszczeniu. Każde z nich to osobny bodziec na tym elemencie. Ta misja używa tylko gestów.
