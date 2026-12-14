<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX9814-microfoonmodule** is een microfoon met automatische versterkingsregeling (AGC): hij zet zijn eigen versterking lager bij harde geluiden en hoger bij zachte, zodat de uitgang ongeveer even groot blijft. Dat is handig voor het opnemen van stemmen, maar maakt hem slecht in het onderscheiden van hard en zacht.

Zijn pinnen zijn AR, OUT, GAIN, VDD (2,7–5,5 V) en GND. OUT rust op 1,25 V en gaat hooguit ongeveer 1 V naar elke kant. GAIN bepaalt de hoogste versterking: open 60 dB, aan GND 50 dB, aan VDD 40 dB. AR bepaalt hoe snel de versterking verandert; laat hem open.

Stel tijdens het draaien het **Geluidsniveau** (dB) en de **Toonhoogte** in; lees OUT op een analoge pin, net als bij de MAX4466.
