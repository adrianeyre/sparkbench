<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115** er en analog-til-digital-omformer med 16-biters resultater. Den måler én av de fire inngangene sine, **A0** til **A3**, mot jord, eller én inngang mot en annen, og sender resultatet til et kort over I2C.

En forsterkningsinnstilling velger full skala, fra ±6,144 V ned til ±0,256 V, så små spenninger kan måles fint. En inngang kan aldri gå over forsyningen eller under jord, uansett forsterkning. Den konverterer 8 til 860 ganger i sekundet: jo saktere den går, jo mindre støy.

**ADDR** setter adressen: åpen eller til GND gir 0x48, til VDD 0x49, til SDA 0x4A og til SCL 0x4B. **ALRT** kan si fra når en måling er klar eller går over en grense. Modulen har egne pull-up-motstander på SDA og SCL. Den går på 2 V til 5,5 V.

Den brukes til presise målinger fra sensorer, batterier og broer, og til å gi analoge innganger til kort som ikke har noen.
