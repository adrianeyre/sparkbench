<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **VEML7700** ist ein Lichtsensor, der in Lux misst, vom schwachen Licht eines dunklen Raums (etwa 0,004 lx pro Zählschritt) bis zu grellem Sonnenschein (etwa 120 000 lx). Seine Fotodiode hat einen Filter, der dem menschlichen Auge entspricht, und ein zweiter, weißer Kanal sieht alles sichtbare Licht.

Die Platine hat fünf Pins: VIN, 3Vo, GND, SCL und SDA. Ihr Spannungsregler lässt sie mit 3,3 V oder 5 V laufen, und 3Vo ist der Ausgang dieses Reglers. Er antwortet immer unter der I2C-Adresse 0x10. Ein Board wählt eine Verstärkung und eine Integrationszeit: Eine längere Zeit und eine höhere Verstärkung sehen schwächeres Licht.

Er passt zu Belichtungsmessern, Pflanzenlampen und Bildschirmen, die der Helligkeit eines Raums folgen.
