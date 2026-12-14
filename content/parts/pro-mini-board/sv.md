<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i Pro Mini-stil** är ett pyttelitet kort byggt kring ATmega328P, samma chip som kortet i Uno-stil, men utan USB-uttag och utan USB-till-seriell-chip. Det gör det litet och billigt för byggen där kortet stannar inuti.

För att ladda upp ett Program eller använda Serial Monitor kopplar du en **USB-seriell-adapter** till dess sexstifts programmeringslist: adapterns TXD till kortets RXI, dess RXD till kortets TXO, och GND till GND. Utan en adapter går kortets Serial-text ingenstans.

Driv det med stadiga 5 V eller 3,3 V på VCC, eller med 6–12 V på RAW genom dess egen regulator. Dess Inställning väljer 5 V eller 3,3 V. Över 5,5 V på VCC, över 12 V på RAW, eller ström åt fel håll skadar det.
