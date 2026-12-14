<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **MAX232** est une puce qui permet à une carte de parler à un vieux port série RS-232. La ligne série d'une carte est à 0 V et 5 V. Une ligne RS-232 va d'environ −8 V à +8 V, et elle est à l'envers : au repos, elle est à −8 V.

La puce fabrique ces hautes tensions à partir de 5 V. Elle utilise quatre condensateurs de 1 µF comme pompe de charge. Mets-les sur C1+ et C1−, C2+ et C2−, V+ et V−.

T1IN reçoit le TX de la carte, et T1OUT l'envoie en RS-232. R1IN reçoit une ligne RS-232, et R1OUT la donne au RX de la carte.

Deux puces MAX232 dos à dos permettent à deux cartes de communiquer par un long câble.
