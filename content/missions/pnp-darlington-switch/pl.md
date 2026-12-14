## title

Przełącznik na tranzystorze Darlingtona PNP

## summary

Darlington PNP przełącza po stronie +. Pociągnij jego bazę w dół, a popłynie duży prąd.

## complete

Twój przełącznik Darlingtona działa. Baza jest utrzymywana w stanie wysokim, więc dioda LED zaczyna wyłączona. Przycisk ciągnie bazę w dół, a ogromne wzmocnienie Darlingtona pozwala płynąć około 15 mA przez diodę LED. TIP127 albo zwykły Darlington PNP wykonałby tę pracę.

## step:add-darlington

Dodaj **Tranzystor Darlingtona PNP**. **TIP127** to dobry początek. Zwykły **Darlington PNP** też się nada. Jego emiter (E) idzie do czerwonego przewodu. Jego baza (B) idzie między dwa rezystory 10 kΩ. Jego kolektor (C) idzie przy rezystorze diody LED. Wciśnij **Uruchom**. Dioda LED pozostaje wyłączona.

## step:add-button

Dodaj **przycisk** od dolnego rezystora 10 kΩ do czarnego przewodu. Wciśnij **Uruchom** i przytrzymaj go przyciskiem **Wciśnij i przytrzymaj**. Baza zostaje pociągnięta w dół, a dioda LED zapala się.

## hint:needs-darlington

Przeciągnij tranzystor Darlingtona PNP z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:emitter-not-to-plus

Emiter (E) PNP idzie do +. Umieść go w kolumnie czerwonego przewodu.

## hint:base-not-to-divider

Baza (B) musi być w jednej kolumnie z punktem między dwoma rezystorami 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) musi być w jednej kolumnie z rezystorem diody LED.

## hint:led-on-too-soon

Dioda LED świeci, zanim wciśnięto przycisk. Sprawdź nóżki: emiter do +, baza między dwoma rezystorami.

## hint:needs-button

Przeciągnij przycisk z szuflady **Części**.

## hint:led-current

Prąd diody LED nie jest jeszcze prawidłowy.

## hint:led-off

Dioda LED jest wyłączona. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**.

## deeper:mirror

Darlington PNP to lustrzane odbicie NPN: TIP127 tworzy parę z TIP122. Oba przenoszą do 5 A i oba potrzebują około 1,4 V między emiterem a bazą, żeby się włączyć.
