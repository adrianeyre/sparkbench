## title

Zliczanie przepływu wody

## summary

Małe kółko czujnika przepływu wody robi impuls przy każdym obrocie. Płytka zlicza impulsy, żeby znaleźć przepływ.

## complete

Twój przepływomierz działa. Woda obraca kółko w YF-S201, a czujnik w środku robi jeden impuls przy każdym obrocie. Płytka zlicza impulsy przerwaniem na pinie 2. Daje to 7,5 impulsu na sekundę na każdy litr na minutę, więc płytka dzieli, żeby wypisać przepływ.

## step:add-led

**Czujnik przepływu wody (YF-S201)** jest już na Stanowisku i podłączony do płytki: OUT do **D2**. Dodaj czerwoną **diodę LED** i rezystor 220 Ω, żeby pokazać płynącą wodę. Rezystor biegnie od pinu **D13** płytki do długiej nóżki diody LED. Krótka nóżka idzie przy czarnym przewodzie.

## step:turn-on-the-tap

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Zaznacz czujnik i podnieś **Przepływ wody** do 6 L/min. Płytka wypisuje przepływ, a dioda LED świeci, dopóki płynie woda.

## tip:turn-on-the-tap

Naciśnij **Uruchom**, potem zaznacz czujnik i podnieś **Przepływ wody**.

## hint:needs-led

Przeciągnij **diodę LED** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:out-not-on-d2

Przewód OUT czujnika musi sięgać do pinu **D2** płytki. Jest już podłączony: nie przesuwaj go.

## hint:led-not-on-d13

Rezystor i dioda muszą tworzyć łańcuch od pinu **D13** płytki do czarnego przewodu. Długa nóżka diody jest skierowana do rezystora.

## hint:no-flow

Płytka jeszcze nie naliczyła 6 L/min. Naciśnij **Uruchom** i poczekaj kilka sekund.

## hint:led-lit

Prąd diod LED nie jest jeszcze właściwy.

## hint:tap-closed

Dioda LED nie świeci. Zaznacz czujnik i podnieś **Przepływ wody**, gdy obwód działa.

## deeper:hall-wheel

Na kółku w czujniku siedzi magnes. Układ z efektem Halla wyczuwa, jak raz na obrót go mija, i robi impuls. Zliczanie impulsów to zadanie dla przerwania: płytka na chwilę przerywa to, co robi, żeby dodać jeden.
