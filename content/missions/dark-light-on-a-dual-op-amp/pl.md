## title

Światło w ciemności na podwójnym wzmacniaczu operacyjnym

## summary

Każdy podwójny wzmacniacz operacyjny może działać jak komparator. Użyj jednego, żeby zapalić diodę LED, gdy czujnik światła widzi ciemność.

## complete

Twoje światło w ciemności działa. Wzmacniacz operacyjny nie ma sprzężenia zwrotnego, więc tylko sprawdza, które wejście jest wyższe. Gdy strona czujnika światła wzrośnie powyżej strony pokrętła, wyjście skacze w górę i dioda LED się zapala. LM358, TL072, NE5532, MCP6002 albo LM2904 – każdy z nich wykona to zadanie.

## step:add-op-amp

Ta płytka działa na 5 V. Dodaj **podwójny wzmacniacz operacyjny**. **LM358** to dobry początek. **TL072**, **NE5532**, **MCP6002** lub **LM2904** też się nada. Policz piny od wycięcia: pin 8 idzie do czerwonego przewodu, a pin 4 do czarnego. Pin 3 (+) idzie przy czujniku światła. Pin 2 (−) idzie przy środkowej nóżce pokrętła. Wciśnij **Uruchom**.

## step:add-led

Dodaj **diodę LED** od rezystora 330 Ω do czarnego przewodu. Jej długa nóżka jest zwrócona do rezystora. Wciśnij **Uruchom**. W pokoju jest jasno, więc dioda LED jest wyłączona. Zaznacz czujnik światła i przesuń **Natężenie światła** w dół do 1 lux.

## hint:needs-op-amp

Przeciągnij podwójny wzmacniacz operacyjny z szuflady **Części**. LM358 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:no-power

Pin 8 musi być w jednej kolumnie z czerwonym przewodem. Pin 4 musi być w jednej kolumnie z czarnym przewodem.

## hint:plus-not-on-sensor

Pin 3 (wejście + pierwszego wzmacniacza operacyjnego) musi być w jednej kolumnie z czujnikiem światła.

## hint:minus-not-on-knob

Pin 2 (wejście − pierwszego wzmacniacza operacyjnego) musi być w jednej kolumnie ze środkową nóżką pokrętła.

## hint:led-not-on-output

Rezystor i dioda LED muszą tworzyć łańcuch od pinu 1, czyli wyjścia, do czarnego przewodu. Długa nóżka diody LED jest zwrócona do rezystora.

## hint:led-current

Dioda LED jeszcze nie robi tego, co powinna.

## hint:still-bright

Dioda LED nie świeci. Zrób ciemno: zaznacz czujnik światła i zmniejsz **Natężenie światła**, gdy obwód działa.

## deeper:low-supply

Wszystkie podwójne wzmacniacze operacyjne tutaj mają te same osiem nóżek, więc można je dowolnie wymieniać. Sprawdź jednak zasilanie. MCP6002 to element na 5,5 V. 9 V by go uszkodziło. Dlatego ta płytka działa na 5 V, które akceptują wszystkie. MCP6002 potrafi też wychylić wyjście niemal do każdej szyny. LM358 lub LM2904 kończą mniej więcej 1,5 V poniżej zasilania.
