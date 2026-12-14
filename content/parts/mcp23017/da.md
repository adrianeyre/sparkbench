<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017** giver seksten ekstra pins over I2C, i to porte med otte: **GPA0**–**GPA7** og **GPB0**–**GPB7**. Hver pin kan være indgang eller udgang, og hver indgang kan slå en svag pull-up til, så en knap til stel ikke behøver andet.

Udgangene driver begge veje og kan tænde en LED fra begge sider. **INTA** og **INTB** fortæller kortet, når en indgang ændrer sig, og husker, hvilken pin der ændrede sig, og hvordan porten så ud i det øjeblik.

**A0**, **A1** og **A2** vælger dens adresse fra 0x20 til 0x27. **RESET** skal holdes HØJ, ellers bliver chippen i nulstilling og svarer ikke. Den kører på 1,8 V til 5,5 V.

Den bruges til store knappaneler, rækker af LED'er og alt, der skal bruge flere pins, end et kort har.
