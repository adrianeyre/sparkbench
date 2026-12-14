## title

Usterki układów wzmacniaczy operacyjnych

## summary

Każdy wzmacniacz operacyjny powinien zapalać diodę LED. Znajdź jeden błąd w każdym obwodzie.

## question:tl072-unpowered

Dioda LED pozostaje ciemna. Który przewód jest w złym miejscu?

## hint:tl072-unpowered

Pin 8 układu to jego zasilanie. Prześledź jego przewód.

## explain:tl072-unpowered

Przewód do pinu 8 jest o jedną kolumnę dalej, więc TL072 nie ma zasilania, a jego wyjście pozostaje na 0 V.

## question:ne5532-led-backwards

Wyjście NE5532 jest wysokie, ale dioda LED pozostaje ciemna. Co jest nie tak?

## hint:ne5532-led-backwards

Sprawdź, w którą stronę jest skierowana dioda LED.

## explain:ne5532-led-backwards

Dioda LED jest włożona odwrotnie, więc blokuje prąd z wyjścia.

## question:mcp6002-ground

Dioda LED pozostaje ciemna. Który przewód idzie do złej szyny?

## hint:mcp6002-ground

Pin 4 układu musi iść do −.

## explain:mcp6002-ground

Przewód z pinu 4 idzie do szyny +. Oba piny zasilania są na +, więc MCP6002 nie ma zasilania.

## question:lm2904-reference

LM2904 nigdy nie zapala diody LED. Która część ma złe ustawienie?

## hint:lm2904-reference

Wejście − musi pozostać poniżej wejścia +, które ma około 4,1 V.

## explain:lm2904-reference

Pokrętło jest odkręcone do oporu, więc wejście − ma blisko 4,75 V. To powyżej wejścia + przy 4,1 V, więc wyjście pozostaje niskie.

## question:tl071-follower-loose

Dioda LED w wtórniku TL071 pozostaje ciemna. Która część jest w złym miejscu?

## hint:tl071-follower-loose

Sprawdź, czy każda nóżka rezystora diody LED dzieli rząd z czymś.

## explain:tl071-follower-loose

Jedna nóżka rezystora diody LED jest w rzędzie sama, więc wyjście nie może dotrzeć do diody LED.
