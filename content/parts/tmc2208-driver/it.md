<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **TMC2208** è un driver per motori passo-passo quasi silenzioso. Entra nello stesso zoccolo StepStick di un A4988.

VIO prende i 3,3 V o 5 V della scheda. VM prende l'alimentazione del motore, fino a 36 V. EN basso lo accende.

Ogni impulso su STEP muove il motore di un micropasso. DIR stabilisce il verso in cui gira.

MS1 e MS2 scelgono 8, 2, 4 o 16 micropassi per ogni passo. Con entrambi bassi, usa 8.
