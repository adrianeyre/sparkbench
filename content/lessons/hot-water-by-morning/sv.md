## title

Varmvatten till morgonen

## summary

Ett tidur slår på varmvattenberedaren på natten, så att vattnet är varmt när du vaknar.

## overview

Många hus värmer sitt vatten i en tank med en **elpatron**: ett stort värmeelement som sitter i vattnet.

El kan vara billigare på natten. Så ett **tidur** slår på beredaren sent på natten och av igen före morgonen. Tanken håller vattnet varmt tills du behöver det.

Ett tidur är en klocka med kontakter. Det sluter dem vid sin **påslagstid** och öppnar dem vid sin **avslagstid**, varje dag.

## components

- **Elnät**: 230 V växelspänning.
- **Tidur**: på efter 5 sekunder, av efter 25 sekunder.
- **Värmeelement**: 3000 W, som en elpatron. Det värmer vattnet till 80 °C.

## circuit

Tryck på **Kör**. Simuleringens klocka startar vid midnatt. Här står varje sekund för en mycket längre tid en riktig natt.

De första 5 sekunderna förblir vattnet kallt. Sedan sluter tiduret och vattnet blir varmt. Vid 25 sekunder öppnar det och vattnet svalnar långsamt.

Markera tiduret och ändra dess tider **På kl.** och **Av kl.**.

## maths

Beredaren är på i:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

En beredare på 3000 W använder 3 kW. I energi är det 3 kWh för varje timme den är på:

$$ E = P × t $$

## deeper:off-peak

Nattaxor tar mindre betalt för el som används på natten, när efterfrågan är låg. Tiduret ställs ofta på några timmar före gryningen. En välisolerad tank förlorar bara några grader per dag, så vatten som värmts klockan 4 är fortfarande varmt på kvällen. Många tankar har också en termostat, som stänger av elementet när vattnet är omkring 60 °C.
