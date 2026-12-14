<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21** er en infrarød afstandssensor. Det ene vindue sender en infrarød stråle ud; det andet ser, hvor den reflekterede plet lander, og vinklen fortæller, hvor langt væk genstanden er. Det omsætter den til en spænding på Vo: omkring 0,4 V ved 80 cm, stigende til omkring 2,3 V ved 10 cm og til sit toppunkt på omkring 3,1 V ved 7 cm.

Kurven er ikke en ret linje: Spændingen følger nogenlunde én over afstanden, så et kort omsætter den tilbage til centimeter med en formel eller en tabel. Dens måleområde er 10 til 80 cm. Tættere end omkring 7 cm falder spændingen igen, så en meget nær genstand ser ud, som om den var længere væk. Hold ting ude af det område, eller monter sensoren et stykke inde fra kanten af din robot.

Den har tre pins, Vo, GND og VCC, og kører på omkring 5 V. Læs Vo med analogRead. Den passer til robotters forhindringsregistrering, vægfølgning og automatiske haner.
