## title

Wybierz przekaźnik

## summary

Przekaźnik to przełącznik poruszany magnesem. Jego cewka potrzebuje właściwego napięcia: 3, 5, 12 lub 24 V.

## complete

Cewka przełączyła przekaźnik, a styki zapaliły diodę LED. Działa przekaźnik 3 V, 5 V, 12 V i 24 V, ale każdy potrzebuje zasilania pasującego do swojej cewki. Cewka i styki nie są połączone, więc mały obwód może przełączać inny.

## step:add-relay

Na płytce jest zielona dioda LED z rezystorem 1 kΩ. Dodaj **przekaźnik**. Jego pin **C1** idzie przy czerwonym przewodzie, a pin **C2** przy czarnym przewodzie. Jego pin **COM** idzie przy czerwonym przewodzie, a pin **NO** do rezystora. Użyj **przekaźnika 12 V** albo innego: **3 V**, **5 V** lub **24 V**.

## step:match-coil

Zaznacz **Zasilacz DC** i ustaw jego **Napięcie** tak, aby pasowało do cewki przekaźnika: 12 V dla przekaźnika 12 V. Naciśnij **Uruchom**. Przekaźnik przeskakuje, a dioda LED się zapala.

## tip:match-coil

Zaznacz **Zasilacz DC** i ustaw jego **Napięcie** tak, aby pasowało do cewki przekaźnika. Naciśnij **Uruchom**.

## hint:needs-relay

Przeciągnij przekaźnik z szuflady **Części** na płytkę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:coil1-not-to-plus

Pin C1 przekaźnika musi być w jednej kolumnie z czerwonym przewodem.

## hint:coil2-not-to-minus

Pin C2 przekaźnika musi być w jednej kolumnie z czarnym przewodem.

## hint:com-not-to-plus

Pin COM przekaźnika musi być w jednej kolumnie z czerwonym przewodem.

## hint:no-not-to-lamp

Pin NO przekaźnika musi być w jednej kolumnie z wolną nóżką rezystora.

## hint:coil-current

Prąd cewki nie jest jeszcze właściwy.

## hint:coil-weak

Przez cewkę prawie nie płynie prąd. Czy cewka jest między czerwonym a czarnym przewodem?

## hint:lamp-current

Prąd diody LED nie jest jeszcze właściwy.

## hint:lamp-dark

Dioda LED jest ciemna, więc przekaźnik nie przeskoczył. Ustaw napięcie **Zasilacza DC** tak, aby pasowało do cewki przekaźnika.

## deeper:coil-voltages

Cewka przekaźnika działa jak rezystor. Cewka przekaźnika 5 V ma około 70 Ω, więc przy 5 V pobiera około 70 mA. Cewka 12 V ma około 400 Ω i pobiera 30 mA. Cewka 24 V ma około 1600 Ω i pobiera 15 mA. Przekaźnik potrzebuje około trzech czwartych napięcia cewki, żeby zadziałać, a puszcza przy około jednej dziesiątej.
