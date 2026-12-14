## title

Krzyż na siatce LED

## summary

Siatka 8×8 ma 64 adresowalne diody LED. Narysuj czerwoną i niebieską przekątną, które tworzą krzyż.

## complete

Krzyż jest narysowany. Wszystkie 64 diody LED tworzą jeden długi łańcuch, który wije się tam i z powrotem, więc co drugi rząd biegnie wstecz. Mała funkcja w programie zamienia x i y na miejsce diody w łańcuchu.

## step:add-grid

Zasilacz USB podaje 5 V na czerwoną szynę. Płytka ma program w **C**, który rysuje dwie przekątne. Zaznacz płytkę, żeby go przeczytać.

Dodaj **Matrycę LED RGB 8×8** z **rezystorem 330 Ω** od **D6** do jej **DIN**. Dodaj **kondensator 1000 µF** między szynami. Połącz **VCC** siatki z **+**, a **GND** z **−**.

## step:run-it

Wciśnij **Uruchom**. Czerwona i niebieska przekątna krzyżują się pośrodku. Świeci szesnaście diod LED.

## tip:run-it

Wciśnij **Uruchom** i patrz na siatkę.

## hint:needs-grid

Przeciągnij **Matrycę LED RGB 8×8** z szuflady **Części**.

## hint:grid-not-powered

Siatka potrzebuje **VCC** na czerwonej szynie **+** i **GND** na niebieskiej szynie **−**.

## hint:needs-capacitor

Dodaj **kondensator 1000 µF** między szynami: **+** do **+**, **−** do **−**.

## hint:grid-dark

Siatka jest ciemna. Sprawdź, czy **rezystor 330 Ω** biegnie od **D6** do **DIN**, a nie do **DOUT**. Potem wciśnij **Uruchom**.

## deeper:snake

Łączenie łańcucha jak węża oszczędza długie przewody: koniec jednego rzędu leży tuż obok początku następnego. Koszt ponosi program. W nieparzystych rzędach numer diody idzie od prawej do lewej, więc funkcja liczy wstecz od końca rzędu.
