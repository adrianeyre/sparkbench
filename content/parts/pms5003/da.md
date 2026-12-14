<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003** tæller partiklerne i luften. En lille ventilator trækker luft gennem dens metalkasse forbi en laser, og en lyssensor tæller glimtene, når støvkorn, røg og pollen driver igennem. Ud fra tællingerne regner den PM1.0, PM2.5 og PM10 ud: massen af partikler mindre end 1, 2,5 og 10 tusindedele af en millimeter i hver kubikmeter (µg/m³).

Den sender en besked på 32 byte over seriel ved 9600 baud én gang i sekundet (aktiv tilstand) eller på forespørgsel (passiv tilstand). Dens ventilator skal have 5 V, men dens serielle ben bruger 3,3 V. SET lav sender den i dvale; RESET lav genstarter den. Efter opstart eller opvågning er ventilatoren ca. 30 sekunder om at falde til ro, før målingerne er rigtige.

Den passer til luftkvalitetsmonitorer, der advarer om røg, pollen eller trafikos.
