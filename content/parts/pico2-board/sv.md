<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Pico 2-stil** är den snabbare uppföljaren till kortet i Pico-stil. Det har chipet RP2350, samma 40 stift i samma ordning och samma 3,3 V-logik, så en Krets byggd för Pico fungerar här också. Dess egen lysdiod sitter på GP25.

Den stora skillnaden är att de flesta GPIO-stiften tål 5 V: en 5 V-signal från en sensor kan gå direkt in i ett stift utan att skada det. De analoga stiften GP26, GP27 och GP28 gör det inte, så håll 5 V borta från dem. Det driver fortfarande sina utgångar med 3,3 V.

Använd det för MicroPython- eller C-projekt som behöver mer fart, eller som läser 5 V-sensorer, till exempel ekot från en ultraljudssensor för avstånd.
