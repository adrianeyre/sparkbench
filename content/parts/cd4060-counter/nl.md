<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4060** is een teller met een eigen klok. Voeg twee weerstanden en een condensator toe en hij tikt vanzelf.

Zet een weerstand van φŌ (pin 10) naar een knooppunt, een condensator van φO (pin 9) naar hetzelfde punt, en een grotere weerstand van daar naar φI (pin 11). Hij tikt op ongeveer 1 ÷ (2,2 × R × C).

Elke uitgang tikt half zo snel als de vorige. Q4 is de klok ÷ 16, en Q14 is ÷ 16.384. Zo wordt een snel getik een langzaam geknipper, of een lange timer.

Een hoog op MR stopt de klok en zet de telling op 0. Het is een CMOS-chip die op 3 V tot 15 V werkt.
