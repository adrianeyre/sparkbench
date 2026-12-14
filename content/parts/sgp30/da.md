<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30** fortæller dig, hvor frisk luften er. Den har en lille varm plade, hvis modstand ændrer sig, når gasser rører den. Ud fra det anslår den to tal: eCO₂, et ækvivalent kuldioxidniveau i ppm (omkring 400 udendørs, over 1000 i et indelukket rum), og TVOC, summen af andre gasser som lugte og opløsningsmidler, i ppb.

Den har fire pins: VIN, GND, SCL og SDA, med en regulator til 3,3 V eller 5 V. Den svarer på I2C-adresse 0x58. Den varme plade trækker omkring 48 mA, meget mere end de fleste sensorer.

Efter et kort har startet den, læser SGP30 faste 400 ppm og 0 ppb de første 15 sekunder, mens pladen varmer op. Derefter skal den læses én gang i sekundet, så den kan holde styr på, hvordan ren luft ser ud.
