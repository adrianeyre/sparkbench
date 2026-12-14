## title

Uruchom elektromagnes układem scalonym

## summary

ULN2803 mieści osiem kluczy tranzystorowych i diody, które je chronią. Jedno wejście wciąga elektromagnes 12 V.

## complete

Przycisk został przytrzymany i elektromagnes się wciągnął. ULN2803 to układ ośmiu kluczy Darlingtona. Każdy może ciągnąć duży odbiornik do szyny −. Jego pin COM łączy wbudowane diody z +, więc szczyt napięcia elektromagnesu przy wyłączaniu zostaje wychwycony. Nie była potrzebna żadna dodatkowa dioda.

## step:add-driver

Dodaj **układ sterownika ULN2803**. Połóż go nad środkowym rowkiem. Jego Pin 1 idzie przy rezystorze 10 kΩ. Jego Pin 9 idzie przy czarnym przewodzie. Jego pin COM, Pin 10, idzie przy czerwonym przewodzie.

## step:add-solenoid

Dodaj **elektromagnes**. Model **12 V** pasuje do tego zasilania. Jedna nóżka idzie przy czerwonym przewodzie. Druga idzie do Pinu 18 układu. Naciśnij **Uruchom**, zaznacz przycisk i użyj **Wciśnij i przytrzymaj**: elektromagnes się wciąga.

## hint:needs-driver

Przeciągnij **sterownik ULN2803** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:input-not-on-resistor

Pin 1 musi być w jednej kolumnie z rezystorem 10 kΩ.

## hint:ground-not-low

Pin 9 musi być w jednej kolumnie z czarnym przewodem.

## hint:com-not-high

Pin 10 (COM) musi być w jednej kolumnie z czerwonym przewodem.

## hint:needs-solenoid

Przeciągnij **elektromagnes** z szuflady **Części**.

## hint:solenoid-not-to-plus

Jedna nóżka elektromagnesu musi być w jednej kolumnie z czerwonym przewodem.

## hint:solenoid-not-on-chip

Druga nóżka elektromagnesu musi być w jednej kolumnie z Pinem 18 układu.

## hint:solenoid-current

Elektromagnes nie dostaje jeszcze właściwego prądu.

## hint:solenoid-off

Elektromagnes stoi. Zaznacz przycisk i użyj **Wciśnij i przytrzymaj**. Sprawdź, czy Pin 9 i Pin 10 układu są podłączone.

## deeper:arrays-of-switches

ULN2003 mieści siedem takich kluczy, a ULN2803 osiem. Użyj jednego do dużego odbiornika albo wszystkich do rzędu odbiorników: przekaźników, lamp albo cewek silnika krokowego. Każde wyjście może przyjąć około 500 mA.
