<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **LM317** is een regelaar die je kunt instellen. Hij houdt 1,25 V tussen zijn pootjes OUT en ADJ. Twee weerstanden bepalen de spanning die je krijgt.

Zet R1, ongeveer 240 Ω, van OUT naar ADJ. Zet R2 van ADJ naar aarde. Dan is OUT 1,25 V keer (1 + R2 / R1). Met R2 op 720 Ω krijg je 5 V.

De ingang moet ongeveer 2 V hoger zijn dan de uitgang. Is dat niet zo, dan zakt de uitgang in. De chip begrenst zijn stroom ook tot ongeveer 2 A. Wordt hij te heet, dan regelt hij zichzelf terug tot hij afkoelt.

Zijn pootjes zijn ADJ, OUT en IN, en dat is niet de volgorde van een 7805. Je gebruikt hem voor een labvoeding die je hoger en lager kunt zetten.
