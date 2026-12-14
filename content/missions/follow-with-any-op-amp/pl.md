## title

Wtórnik z dowolnym wzmacniaczem operacyjnym

## summary

Wiele pojedynczych wzmacniaczy operacyjnych robi to samo. Użyj dowolnego, żeby skopiować napięcie z pokrętła i zapalić diodę LED.

## complete

Twój wtórnik działa. Wzmacniacz operacyjny kopiuje napięcie pokrętła na wyjście, a dioda LED bierze prąd ze wzmacniacza, nie z pokrętła. 741, TL071, OP07 albo CA3140 – każdy z nich zrobiłby tę robotę.

## step:add-op-amp

Dodaj pojedynczy **wzmacniacz operacyjny**. Klasyczny **741** to dobry początek. **TL071**, **OP07** albo **CA3140** też się nadadzą. Jego wejście + idzie obok środkowej nóżki pokrętła. Potem dodaj **Przewód** od jego wyjścia do wejścia −. To **sprzężenie zwrotne**. Naciśnij **Uruchom**. Wyjście kopiuje pokrętło: około 4,5 V.

## step:add-led

Dodaj **diodę LED** od rezystora 330 Ω do czarnego przewodu. Jej długa nóżka jest zwrócona do rezystora. Zaznacz pokrętło i ustaw **Położenie pokrętła** na 0,7. Naciśnij **Uruchom**. Wyjście nadal kopiuje pokrętło, a dioda LED się zapala.

## hint:needs-op-amp

Przeciągnij pojedynczy wzmacniacz operacyjny z szuflady **Części**. 741 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:no-power

Pin zasilania + wzmacniacza operacyjnego musi dzielić kolumnę z czerwonym przewodem. Jego pin zasilania − idzie do czarnego przewodu.

## hint:input-not-on-knob

Wejście + wzmacniacza operacyjnego musi dzielić kolumnę ze środkową nóżką pokrętła, czyli suwakiem.

## hint:no-feedback

Połącz wyjście wzmacniacza operacyjnego z jego wejściem − Przewodem.

## hint:output-wrong

Wyjście nie kopiuje pokrętła. Sprawdź Przewód sprzężenia zwrotnego i czy **Położenie pokrętła** jest pośrodku.

## hint:led-not-on-output

Rezystor i dioda LED muszą tworzyć łańcuch od wyjścia wzmacniacza operacyjnego do czarnego przewodu. Długa nóżka diody LED jest zwrócona do rezystora.

## hint:output-sags

Wyjście nie ma około 6,3 V. Ustaw **Położenie pokrętła** na 0,7 i sprawdź, czy dioda LED nie jest podłączona wprost do pokrętła.

## hint:led-current

Dioda LED nie robi jeszcze tego, co powinna.

## hint:led-dim

Dioda LED świeci słabo. Przekręć pokrętło do 0,7 i naciśnij **Uruchom**.

## deeper:single-chips

Wszystkie te układy mają w środku jeden wzmacniacz operacyjny i takie same nóżki. Różnią się wewnątrz. 741 to stary klasyk. TL071 i CA3140 mają bardzo dużą rezystancję wejściową, więc prawie nie obciążają pokrętła. OP07 jest zrobiony do malutkich błędów, więc pozostaje dokładny. Do jednej diody LED i pokrętła nadaje się każdy z nich.
