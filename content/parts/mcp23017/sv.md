<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017** lägger till sexton stift över I2C, i två portar om åtta: **GPA0**–**GPA7** och **GPB0**–**GPB7**. Varje stift kan vara ingång eller utgång, och varje ingång kan slå på ett svagt pull-up-motstånd, så en knapp till jord behöver inget mer.

Utgångarna drar åt båda hållen och kan tända en lysdiod från vilken sida som helst. **INTA** och **INTB** talar om för kortet när en ingång ändras, och kommer ihåg vilket stift som ändrades och hur porten såg ut just då.

**A0**, **A1** och **A2** bestämmer adressen från 0x20 till 0x27. **RESET** måste hållas HIGH, annars stannar chippet i återställning och svarar inte på något. Den går på 1,8 V till 5,5 V.

Den används för stora knappaneler, rader av lysdioder och allt som behöver fler stift än ett kort har.
