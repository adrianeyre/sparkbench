## title

Skriv på ett tangentbord

## summary

Ett 4×4-tangentbord är sexton tangenter i ett rutnät. Ett kort skannar raderna och kolumnerna för att hitta vilken tangent du tryckte på.

## complete

Kortet såg din tangent och skrev ut dess text. Ett 4×4-tangentbord har 8 kablar, inte 16. Varje tangent kopplar en radkabel till en kolumnkabel. Kortet drar kolumnerna låga en i taget och letar efter raden som går låg tillsammans med den.

## step:start-board

Ett **mikrokontroller**-kort, ett **4×4-tangentbord** och en grön lysdiod är kopplade. Tryck på **Kör** och öppna **Seriemonitor**. Kortet säger “Press a key.”

## step:press-key

Markera **tangentbordet** och tryck på tangent **5**. Kortet skriver ut “Key: 5”.

## tip:start-board

Tryck på **Kör** och öppna **Seriemonitor**.

## tip:press-key

Markera tangentbordet och tryck på tangent 5.

## hint:needs-keypad

Tangentbordet saknas. Dra ett **4×4-tangentbord** från lådan **Delar** till arbetsbänken och koppla det till kortet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:program-silent

Tryck på **Kör** och vänta en stund medan kortet startar sitt program.

## hint:key-not-seen

Kortet har inte sett tangenten. Tryck på **Kör**, markera sedan tangentbordet och tryck på tangent **5**. Kontrollera de åtta kablarna.

## deeper:scanning

Sexton tangenter på sexton ben skulle ta slut på ett litet kort. Ett rutnät behöver bara rader plus kolumner: 4 + 4 = 8 ben. Keypad-biblioteket sätter en kolumn låg i taget. Om en rad också läser låg är tangenten där de korsar nedtryckt. Ett 3×4-tangentbord, som på en telefon, använder samma trick med 7 kablar.
