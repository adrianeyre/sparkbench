<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226** er en måler for strøm og effekt. Strømmen går fra IN+ til IN− gjennom en shuntmotstand på 0,1 Ω på kortet, og brikken måler den bitte lille spenningen over den (2,5 µV per telling). Den måler også spenningen på VBUS, opptil 36 V (1,25 mV per telling), og ganger dem sammen for å gi effekten.

Kortet har åtte pinner: VCC, GND, SCL, SDA, ALE (alarm), VBS, IN+ og IN−. Den går på 2,7 V til 5,5 V og svarer på I2C-adresse 0x40 slik den kommer; loddeputene A0 og A1 velger andre. Koble VBS til IN− for å følge med på lastens egen forsyning. ALE går lav når en måling passerer en grense som kortet stiller inn.

Den passer til batterimålere, solcelleladere og til å måle hvor mye effekt et prosjekt bruker.
