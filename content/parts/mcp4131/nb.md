<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131** er et digitalt potensiometer. Det har en motstandsbane fra P0A til P0B og en glider, P0W, som sklir langs den, akkurat som en knott. Et kort flytter glideren over SPI i stedet for med hånden. Det finnes 129 posisjoner: 0 setter glideren ved P0B og 128 ved P0A, og den starter i midten. Hele banen er 5 kΩ, 10 kΩ, 50 kΩ eller 100 kΩ, valgt med delens innstilling Motstand.

Det er en brikke med 8 pinner. CS, SCK og SDI/SDO er SPI-pinnene, og VSS og VDD gir den strøm fra 1,8 V til 5,5 V. For å stille glideren setter du CS LOW og sender to byte: 0x00, og så posisjonen. Én enkelt byte 0x04 flytter den ett steg opp, og 0x08 ett steg ned. Endene av banen må holde seg mellom VSS og VDD.

Bruk det der et program skal skru på knotten: en volumkontroll, kontrasten på en skjerm eller forsterkningen i en forsterker.
