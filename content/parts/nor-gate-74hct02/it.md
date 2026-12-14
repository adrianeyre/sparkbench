<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il chip **porta NOR (74HCT02)** contiene quattro porte NOR a 2 ingressi. L'uscita di una porta NOR è alta solo quando entrambi gli ingressi sono bassi.

È un chip a 14 pin con il pin 14 a +5 V e il pin 7 a massa. Attenzione: la sua disposizione dei pin è diversa da quella della maggior parte degli altri chip di porte, con ogni uscita prima dei suoi ingressi. È HCT, quindi accetta i livelli TTL e funziona a 5 V.

Due porte NOR collegate in croce fanno un latch set-reset, una semplice memoria che ricorda un bit.
