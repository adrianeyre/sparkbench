<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115** er en analog-til-digital-konverter med 16-bit resultater. Den måler hver af sine fire indgange, **A0** til **A3**, mod stel, eller én indgang mod en anden, og sender resultatet til et kort over I2C.

En forstærkningsindstilling vælger fuldt udslag, fra ±6,144 V ned til ±0,256 V, så små spændinger kan måles fint. En indgang kan aldrig gå over forsyningen eller under stel, uanset forstærkningen. Den konverterer fra 8 til 860 gange i sekundet: jo langsommere, jo mindre støj.

**ADDR** bestemmer adressen: åben eller til GND giver 0x48, til VDD 0x49, til SDA 0x4A og til SCL 0x4B. **ALRT** kan melde, når en måling er klar eller går over en grænse. Modulet har egne pull-up-modstande på SDA og SCL. Den kører på 2 V til 5,5 V.

Den bruges til præcise målinger fra sensorer, batterier og broer, og til at give analoge indgange til kort, der ikke har nogen.
