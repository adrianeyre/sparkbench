<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **APDS-9960** is drie sensoren in één klein pakketje. Hij meet hoe dichtbij iets is (een nabijheidsgetal van 0, ver weg, tot 255, heel dichtbij), leest rood, groen, blauw en helder licht, en ziet een hand omhoog, omlaag, naar links of naar rechts vegen. Hij praat met een board via I2C op adres 0x39.

Hij zit op een klein paars printje met een donker langwerpig pakketje met twee vensters: een voor een infraroodled en een voor de sensoren. Zijn INT-pin gaat laag als er iets gebeurt, zoals een gebaar of een hand die dichtbij komt. Hij werkt alleen op 3,3 V: 5 V op VCC maakt hem kapot.

Hij past bij aanraakvrije schakelaars, lampen waar je naar zwaait en telefoons die het scherm uitzetten als je ze tegen je oor houdt.
