<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017** legger til seksten pinner over I2C, i to porter på åtte: **GPA0**–**GPA7** og **GPB0**–**GPB7**. Hver pinne kan være en inngang eller en utgang, og hver inngang kan slå på en svak pull-up, så en knapp til jord trenger ikke noe mer.

Utgangene driver begge veier og kan tenne en LED fra begge sider. **INTA** og **INTB** sier fra til kortet når en inngang endrer seg, og husker hvilken pinne som endret seg og hvordan porten så ut på det tidspunktet.

**A0**, **A1** og **A2** setter adressen fra 0x20 til 0x27. **RESET** må holdes HIGH, ellers blir brikken stående i tilbakestilling og svarer ikke på noe. Den går på 1,8 V til 5,5 V.

Den brukes til store knappepaneler, rader med LED-er og alt som trenger flere pinner enn et kort har.
