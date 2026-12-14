## title

Fyra tangenter, fyra lampor

## summary

Ett 1×4-tangentbord har en gemensam kabel och en kabel för varje tangent. Varje tangent tänder lampan bredvid.

## complete

Varje tangent tände sin egen lysdiod. Den gemensamma kabeln går till jord, och varje tangentkabel går till ett stift med pull-up. När du trycker på en tangent förbinds dess stift med jord, så stiftet läser lågt.

## step:start-board

Ett **mikrokontrollerkort**, ett **1×4-tangentbord** och fyra lysdioder är kopplade. Tryck på **Kör**. Lysdioderna förblir mörka.

## step:press-key

Markera **tangentbordet** och tryck på tangent **3**. Kortet skriver ut ”Key 3” och den tredje lysdioden tänds.

## tip:start-board

Tryck på **Kör**.

## tip:press-key

Markera tangentbordet och tryck på tangent 3.

## hint:needs-keys

Tangentbordet saknas. Dra ett **1×4 membrantangentbord** från lådan **Delar** till arbetsbänken och koppla det till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:led-lit-early

En lysdiod lyser innan någon tangent trycks. Kontrollera tangentbordets kablar.

## hint:key-not-seen

Kortet har inte sett tangenten. Tryck på **Kör**, markera sedan tangentbordet och tryck på tangent **3**. Kontrollera de fem kablarna.

## deeper:pull-up

Kortets stift är inställda på INPUT_PULLUP, vilket drar upp varje stift till 5 V med ett stort motstånd inuti chippet. En nedtryckt tangent förbinder stiftet med jord, och jorden vinner. Så stiftet läser **lågt** medan tangenten är nedtryckt.
