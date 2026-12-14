<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X** er en laser-afstandssensor. Den sender en puls af usynligt infrarødt laserlys ud og måler, hvor lang tid lyset er om at komme tilbage: dets flyvetid. Det giver afstanden i millimeter, fra nogle få centimeter op til omkring 2 m, og den er ligeglad med, hvilken farve målet har.

Den sidder på et lille print med en seks-polet stikliste: VIN, GND, SCL, SDA, GPIO1 og XSHUT. Den kører på 3,3 V eller 5 V og svarer på I2C-adresse 0x29. Hold XSHUT lav, og den slukker; sådan giver du to sensorer forskellige adresser: Hold den ene slukket, skift den andens adresse, og lad så den første starte. GPIO1 går lav, når en måling er klar.

Hver måling tager omkring 33 ms som standard; et længere tidsbudget giver mere stabile målinger. Den passer til robotters forhindringsregistrering, håndregistrering og præcis måling af korte afstande.
