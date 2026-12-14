<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** måler temperatur og luftfugtighed, og den er en af de mere nøjagtige billige sensorer: omkring ±0,3 °C og ±2 % fugtighed. Den sender hver måling med en kontrolsum, så et kort kan se, om beskeden blev forvansket på vejen.

Den sidder på et lille blåt print med VIN, GND, SCL, SDA, AD og AL. En regulator lader den køre på 3,3 V eller 5 V. Den taler I2C på 0x44, eller 0x45, hvis du binder AD høj, så to kan dele én bus. AL er en alarmudgang, som kortet kan sætte grænser for.

Indeni er et lille varmelegeme. Slå det til, og målingen varmes op med nogle få grader: Det er der for at tørre sensoren, efter den har været i meget fugtig luft.
