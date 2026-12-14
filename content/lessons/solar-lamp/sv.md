## title

En sollampa

## summary

En solpanel gör el av solljus. En växelriktare gör om den till nätström för en lampa.

## overview

En **solpanel** består av många **solceller**. Varje cell gör om ljus till en liten likspänning, ungefär en halv volt. Sextio i rad ger ungefär 30 V.

En nätlampa behöver växelström, inte likström. En **växelriktare** gör om likström till nätström.

I full sol ger panelen mycket effekt och lampan lyser. Men när solen går ner ger panelen ingenting och lampan slocknar. Det är problemet med solenergi.

## components

- **Solpanel**: 100 W i full sol.
- **Växelriktare**: likström in, nätström ut. Den behöver minst 21,6 V för att starta.
- **Lampa**: 25 W.

## circuit

Tryck på **Kör**. I full sol startar växelriktaren och lampan lyser.

Markera solpanelen och dra ner **Solljus** till 0, som om natten faller. Panelens spänning sjunker, växelriktaren stannar och lampan slocknar.

## maths

Panelens effekt är dess spänning gånger dess ström:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Växelriktaren förlorar lite effekt som värme, så panelen måste ge mer än lampan använder.

## deeper:garden-lights

En sollampa för trädgården löser nattproblemet med ett batteri. På dagen laddar den lilla panelen batteriet. När en ljussensor märker att det är mörkt tänder en liten krets en lysdiod, som lyser hela natten på batteriet. Lysdioder behöver bara några hundradels watt, så en pytteliten panel räcker.
