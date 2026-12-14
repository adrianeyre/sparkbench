## title

Een batterijspanning meten

## summary

Een spanningssensormodule verkleint de spanning van een batterij zodat een bord van 5 V hem kan lezen. Voeg een waarschuwing voor een lage batterij toe.

## complete

Je batterijbewaking werkt. In de module delen twee weerstanden de batterijspanning door vijf, dus 9 V wordt 1,8 V op de S-pin, die het bord op A0 kan lezen. Het programma vermenigvuldigt met vijf om de echte spanning af te drukken en laat de led branden als die onder 7,5 V zakt.

## step:add-led

De **spanningssensormodule** staat al op de Werkbank, aangesloten op de batterij en op pin **A0** van het bord. Voeg een rode **led** en een weerstand van 220 Ω toe voor de waarschuwing. De weerstand gaat van pin **D13** van het bord naar het lange pootje van de led. Het korte pootje gaat bij de zwarte draad. Druk op **Start**. De batterij is vers, dus de led blijft donker.

## step:flatten-the-battery

Selecteer de batterij en zet de **Spanning** op 6 V, alsof hij leegloopt. Het bord drukt de nieuwe spanning af en de led gaat branden.

## tip:flatten-the-battery

Selecteer de batterij en verlaag dan zijn instelling **Spanning** terwijl de schakeling draait.

## hint:needs-led

Sleep een **led** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:s-not-on-a0

De S-draad van de module moet pin **A0** van het bord bereiken. Hij is al aangesloten: verplaats hem niet.

## hint:led-not-on-d13

De weerstand en de led moeten een keten vormen van pin **D13** van het bord naar de zwarte draad. Het lange pootje van de led wijst naar de weerstand.

## hint:led-dark

De led brandt, maar de batterij is vers. Controleer de pootjes van de led.

## hint:led-lit-early

De led brandt, maar de batterij is vers. Controleer de pootjes van de led.

## hint:no-reading

Het bord heeft geen spanning afgedrukt. Druk op **Start** en wacht even.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:battery-still-good

De led is donker. Selecteer de batterij en zet de **Spanning** onder 7,5 V.

## deeper:divide-by-five

De twee weerstanden van de module zijn 30 kΩ en 7,5 kΩ. De kleine neemt een vijfde van de spanning. Tot 25 V geeft tot 5 V op S, dus de module leest tot 25 V op een bord van 5 V. Verbind nooit de + van een batterij rechtstreeks met een pin van een bord.
