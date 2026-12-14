<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **RGB-LED-ringen** har 12 färg-LED i en cirkel. Varje LED har ett litet chip inuti (WS2812B-stil), så du kan ställa in varje LED på sin egen färg.

Kortet skickar alla färger längs en datatråd till DIN. Varje LED behåller sin egen färg och för resten vidare via DOUT, så ringar och slingor kan kedjas.

Varje LED tar upp till 60 mA vid full vit färg. Ett litet motstånd (300 till 500 Ω) i datatråden och en stor kondensator över matningen hjälper den att fungera pålitligt. Den går på 5 V.
