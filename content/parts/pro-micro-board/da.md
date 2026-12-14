<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Pro Micro-stil** er et lille 5 V-board bygget omkring ATmega32U4. I modsætning til de fleste boards har dets chip USB indbygget, så det behøver ingen USB-til-seriel-chip.

Det betyder, at det kan lade, som om det er et **USB-tastatur eller en mus**. Med bibliotekerne Keyboard og Mouse kan et program skrive tekst og trykke på taster på computeren eller flytte og klikke med markøren. Se, hvad det skriver, i den foregivne computer.

Dets Serial-port er selve USB'en; benene TXO og RXI er en anden port, Serial1. Dets to LED'er viser USB-trafik; RX-LED'en på ben 17 lyser, når benet er LOW.
