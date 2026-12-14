## title

Solpaneler på ett tak

## summary

En panel på taket driver en växelriktare, som tänder lamporna i ett hus. Panelen måste ge mer effekt än de använder.

## overview

Solpaneler på ett tak vänds mot solen. Var och en ger upp till ungefär 300 W i full sol. En **växelriktare** gör om deras likström till nätström för huset.

Växelriktaren är inte perfekt. Den förlorar lite effekt som värme och använder lite för att gå själv. Så panelerna måste ge mer än lamporna och allt annat använder.

När solen går bakom ett moln ger panelerna mindre. Riktiga hus är också anslutna till elnätet, som fyller på skillnaden.

## components

- **Solpanel**: 300 W i full sol.
- **Växelriktare**: ungefär 90 % verkningsgrad, och den använder 10 W själv.
- **Två lampor**: en lampa på 100 W i köket och en på 60 W i hallen.

## circuit

Tryck på **Kör**. Båda lamporna lyser. Markera solpanelen för att se dess spänning och ström.

Dra ner **Solljus** långsamt. Först fortsätter lamporna lysa. När panelen inte längre kan ge tillräckligt med effekt sjunker dess spänning och växelriktaren stänger av.

## maths

Lamporna använder {{ kitchen.wattage + hall.wattage : W }}. Växelriktaren lägger till 10 W och har 90 % verkningsgrad, så panelen måste ge:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Simulatorn mäter {{ P(panel) }} ut ur panelen.

## deeper:mppt

En panel ger sin största effekt vid en enda spänning, här ungefär 31 V: dess punkt för maximal effekt. Riktiga växelriktare flyttar hela tiden sin inspänning för att hitta den punkten när ljuset ändras. Det kallas MPPT, maximum power point tracking. Takpaneler kopplas ofta i strängar om tio eller fler, så växelriktaren ser några hundra volt.
