## title

Välj en binärräknare

## summary

En binärräknare räknar en klockas slag och visar antalet på fyra lysdioder.

## complete

Räknaren lade till ett vid varje slag. De fyra lysdioderna visar antalet binärt, 1, 2, 4 och 8. 74HC393, 74HCT393 och 74LS393 räknar alla på samma sätt.

## step:add-chip

En 555-timer gör en långsam klocka, ungefär två slag i sekunden. Lägg till ett **binärräknare**-chip över mittgapet, bredvid. Vilken som helst duger: en 74HC393, en 74HCT393 eller en 74LS393.

## step:add-leds

Lägg till de fyra **lysdioderna**, var och en med sitt 330 Ω-**motstånd**, från räknarens fyra utgångar till −-sidan. Tryck på **Kör**. Den gröna lysdioden, den lägsta biten, blinkar vid varje slag. De andra blinkar långsammare.

## hint:needs-chip

Dra räknarchippet från lådan **Delar** till mittgapet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-leds

Dra fyra lysdioder från lådan **Delar**.

## hint:keep-running

Låt den gå några sekunder för att se lysdioderna blinka.

## hint:never-on

En lysdiod har inte tänts. Kontrollera åt vilket håll varje lysdiod sitter.

## hint:never-off

En lysdiod förblir tänd. Kontrollera att var och en är ansluten till sin egen räknarutgång.

## deeper:binary

Varje utgång växlar med halva hastigheten av den före. Läs lysdioderna som 1, 2, 4 och 8, så räknar mönstret från 0 till 15 och börjar sedan om.
