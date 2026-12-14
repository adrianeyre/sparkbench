## title

Sollampa

## summary

Tänd en lampa med en solpanel, och se vad som händer på natten.

## complete

Du har tänt en lampa med solljus. Växelriktaren gör om panelens likström till nätström. På natten ger panelen ingenting, så en sollampa behöver också ett batteri.

## step:add-inverter

Lägg till en **växelriktare**. Koppla dess DC-ingång + och − till solpanelens + och −.

## step:add-lamp

Lägg till en **lamphållare** på växelriktarens fas och nolla, och ställ dess **Lampans effekt** på 25 W. Tryck på **Kör**. Dra sedan ner panelens **Solljus** till 0.

## tip:add-inverter

Lägg till en växelriktare. Dess DC-ingång + går till panelens +, och dess DC-ingång − till panelens −.

## tip:add-lamp

Lägg till en lamphållare med sin fas och nolla på växelriktarens fas och nolla.

## hint:no-inverter

Lägg till en växelriktare. Dess DC-ingång + går till panelens +, och dess DC-ingång − till panelens −.

## hint:no-lamp

Lägg till en lamphållare med sin fas och nolla på växelriktarens fas och nolla.

## hint:never-lit

Lampan har inte lyst än. I full sol borde växelriktaren starta. Sitter lampan på växelriktarens utgång?

## hint:still-lit

Lampan lyser fortfarande. Dra ner solpanelens **Solljus** till 0.

## deeper:night

Utan solljus ger panelen ingen ström. Växelriktarens ingång sjunker under 80 % av 24 V, så den stänger av i stället för att tömma sin källa. En batteribackup löser det.
