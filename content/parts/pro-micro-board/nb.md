<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Pro Micro-lignende kort** er et lite 5 V-kort bygget rundt ATmega32U4. Ulikt de fleste kort har brikken innebygd USB, så det trenger ingen USB-til-seriell-brikke.

Det betyr at det kan late som det er et **USB-tastatur eller en USB-mus**. Med Keyboard- og Mouse-bibliotekene kan et program skrive tekst og trykke taster på datamaskinen, eller flytte pekeren og klikke. Se hva det skriver på liksom-datamaskinen.

Serial-porten er selve USB-en; pinnene TXO og RXI er en port nummer to, Serial1. De to LED-ene viser USB-trafikk; RX-LED-en på pinne 17 lyser når pinnen er LOW.
