<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30** forteller deg hvor frisk luften er. Den har en bitteliten varmeplate som endrer motstand når gasser berører den. Ut fra det anslår den to tall: eCO₂, et tilsvarende karbondioksidnivå i ppm (omtrent 400 utendørs, over 1000 i et surt rom), og TVOC, summen av andre gasser som lukt og løsemidler, i ppb.

Den har fire pinner: VIN, GND, SCL og SDA, med en regulator for 3,3 V eller 5 V. Den svarer på I2C-adresse 0x58. Varmeplaten trekker omtrent 48 mA, mye mer enn de fleste sensorer.

Etter at et kort har startet den, leser SGP30 fast 400 ppm og 0 ppb de første 15 sekundene mens platen varmes opp. Deretter bør den leses én gang i sekundet, så den kan holde rede på hvordan ren luft ser ut.
