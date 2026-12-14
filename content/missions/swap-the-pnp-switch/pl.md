## title

Wymień przełącznik PNP

## summary

Tranzystor PNP przełącza po stronie +. Wiele małych tranzystorów PNP robi tę samą robotę.

## complete

Twój przełącznik PNP działa. Baza zaczyna w stanie wysokim, więc dioda LED jest wyłączona. Przycisk ściąga bazę w dół, prąd wypływa z bazy, a dioda LED świeci. Tę pracę mógłby wykonać BC557, BC558, BC327, 2N2907, 2N4403, S8550 lub 2N5401.

## step:add-pnp

Dodaj mały **tranzystor PNP**. **BC557** to dobry początek. **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** albo **2N5401** też się nada. Jego emiter (E) idzie do czerwonego przewodu. Jego baza (B) idzie między dwa rezystory 10 kΩ. Jego kolektor (C) idzie przy rezystorze diody LED. Naciśnij **Uruchom**. Dioda LED pozostaje wyłączona.

## step:add-button

Dodaj **przycisk** od dolnego rezystora 10 kΩ do czarnego przewodu. Naciśnij **Uruchom** i przytrzymaj go za pomocą **Wciśnij i przytrzymaj**. Baza zostaje ściągnięta w dół, a dioda LED świeci.

## hint:needs-pnp

Przeciągnij mały tranzystor PNP z szuflady **Części**. BC557 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:emitter-not-to-plus

Emiter (E) tranzystora PNP idzie do +. Umieść go w kolumnie czerwonego przewodu.

## hint:base-not-to-divider

Baza (B) musi dzielić kolumnę z punktem między dwoma rezystorami 10 kΩ.

## hint:collector-not-to-led

Kolektor (C) musi dzielić kolumnę z rezystorem diody LED.

## hint:led-on-too-soon

Dioda LED świeci, zanim naciśnięto przycisk. Sprawdź nóżki tranzystora PNP: emiter do +, baza do rezystorów.

## hint:needs-button

Przeciągnij przycisk z szuflady **Części**.

## hint:led-current

Prąd diody LED nie jest jeszcze właściwy.

## hint:led-off

Dioda LED jest wyłączona. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**.

## deeper:pairs

Wiele tranzystorów PNP ma partnera NPN o tym samym rozmiarze i wzmocnieniu. BC557 tworzy parę z BC547, BC327 z BC337, a 2N2907 z 2N2222. Para pozwala budować obwody, które pchają i ciągną.
