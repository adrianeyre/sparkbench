<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PMS5003** teller partiklene i lufta. En liten vifte trekker luft gjennom metallboksen forbi en laser, og en lyssensor teller glimtene når små korn av støv, røyk og pollen driver forbi. Ut fra tellingene regner den ut PM1.0, PM2.5 og PM10: massen av partikler mindre enn 1, 2,5 og 10 tusendels millimeter i hver kubikkmeter (µg/m³).

Den sender en melding på 32 byte over seriell på 9600 baud én gang i sekundet (aktiv modus), eller når den blir spurt (passiv modus). Viften trenger 5 V, men seriellpinnene bruker 3,3 V. SET lav får den til å sove; RESET lav starter den på nytt. Etter at den har fått strøm eller våknet, trenger viften omtrent 30 sekunder på å komme i gang før målingene blir riktige.

Den passer til luftkvalitetsmålere som varsler om røyk, pollen eller eksos fra trafikken.
