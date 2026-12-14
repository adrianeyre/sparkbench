## title

Wykryj światło IR fototranzystorem

## summary

Fototranzystor IR przepuszcza prąd, gdy pada na niego światło podczerwone. Użyj jednego, żeby zapalić diodę LED, gdy IR zgaśnie.

## complete

Twój detektor IR działa. Światło podczerwone na fototranzystorze przepuszcza prąd z jego nóżki C do nóżki E, więc C pozostaje niskie. Przerwij podczerwień, a przestaje przewodzić. C rośnie i tranzystor NPN zapala diodę LED.

## step:add-photo

Dodaj **fototranzystor IR**. Jego nóżka C idzie do kolumny, w której spotykają się dwa rezystory 10 kΩ. Jego nóżka E idzie przy czarnym przewodzie. Naciśnij **Uruchom**. Światło IR jest jasne, więc dioda LED pozostaje ciemna.

## step:cut-the-ir

Zaznacz fototranzystor i przesuń **Światło IR** w dół do 0,01 mW/cm². Dioda LED się zapala.

## tip:cut-the-ir

Zaznacz fototranzystor, a potem przesuwaj **Światło IR** w dół, gdy Obwód działa.

## hint:needs-photo

Przeciągnij **fototranzystor IR** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:photo-not-in-loop

Przez fototranzystor nie płynie prąd. Jego nóżka C musi być w tej samej kolumnie co dwa rezystory 10 kΩ, a nóżka E w kolumnie czarnego przewodu.

## hint:e-not-to-minus

Nóżka E fototranzystora musi być w tej samej kolumnie co czarny przewód.

## hint:led-dark

Dioda LED świeci, ale światło IR jest jasne. Sprawdź nóżki fototranzystora.

## hint:led-lit-early

Dioda LED świeci, ale światło IR jest jasne. Sprawdź nóżki fototranzystora.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:ir-still-bright

Dioda LED nadal jest ciemna. Zaznacz fototranzystor i przesuń **Światło IR** w dół do 0,01 mW/cm².

## deeper:invisible-light

Twoje oczy nie widzą światła podczerwonego, ale fototranzystor tak. Światło padające na jego obszar bazy wytwarza prąd, który jest wzmacniany jak prąd wpływający do bazy tranzystora. Używa się go w pilotach, czujnikach linii i alarmach z przerwaną wiązką.
