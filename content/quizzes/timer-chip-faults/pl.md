## title

Usterki układów czasowych

## summary

Każdy układ czasowy powinien migać diodą LED. Znajdź błąd w każdym obwodzie.

## question:icm7555-reset

Dioda LED nigdy nie miga. Który przewód idzie do złej szyny?

## hint:icm7555-reset

Pin 4 (reset) musi być utrzymywany w stanie wysokim, żeby układ czasowy działał.

## explain:icm7555-reset

Przewód z pinu 4 idzie do szyny −. Niski reset zatrzymuje ICM7555, a jego wyjście pozostaje niskie.

## question:tlc555-no-power

Dioda LED nigdy nie miga. Który przewód jest w złym miejscu?

## hint:tlc555-no-power

Pin 8 to zasilanie układu. Prześledź jego przewód.

## explain:tlc555-no-power

Przewód do pinu 8 jest o jedną kolumnę dalej, więc TLC555 nie ma zasilania.

## question:lmc555-led-backwards

LMC555 działa, ale dioda LED nigdy się nie zapala. Co jest nie tak?

## hint:lmc555-led-backwards

Sprawdź, w którą stronę jest skierowana dioda LED.

## explain:lmc555-led-backwards

Dioda LED jest włożona odwrotnie, więc blokuje prąd z wyjścia.

## question:icm7556-second-reset

Zielona dioda LED miga, ale czerwona nigdy. Który przewód idzie do złej szyny?

## hint:icm7556-second-reset

Każdy układ czasowy ma swój własny pin resetu: 4 i 10.

## explain:icm7556-second-reset

Pin 10 jest podłączony do −, więc drugi układ czasowy ICM7556 jest trzymany w resecie. Pierwszy układ czasowy nadal działa.

## question:icm7556-no-power

Żadna z diod LED nie miga. Który przewód jest w złym miejscu?

## hint:icm7556-no-power

Pin 14 to zasilanie układu.

## explain:icm7556-no-power

Przewód do pinu 14 jest o jedną kolumnę dalej, więc żaden z układów czasowych nie ma zasilania.
