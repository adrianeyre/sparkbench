<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**A4988 stepperdriver** er et lite kort som styrer en bipolar stegmotor som NEMA 17. Hver puls på STEP flytter motoren ett steg, og DIR bestemmer retningen.

MS1, MS2 og MS3 velger mikrosteg: hele, halve, fjerdedels, åttedels eller sekstendedels steg, for jevnere bevegelse. En liten justering stiller inn strømgrensen for å beskytte motoren. Logikken får strøm på VDD, og motoren på VMOT, 8 til 35 V. Å slå på motorforsyningen uten logikkforsyningen er en feil.

Det er driveren i mange 3D-printere og CNC-maskiner.
