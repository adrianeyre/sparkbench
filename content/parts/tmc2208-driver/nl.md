<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **TMC2208** is een stepperdriver die bijna geen geluid maakt. Hij past in hetzelfde StepStick-voetje als een A4988.

VIO krijgt de 3,3 V of 5 V van het board. VM krijgt de motorvoeding, tot 36 V. EN laag zet hem aan.

Elke puls op STEP zet de motor één microstap verder. DIR bepaalt de draairichting.

MS1 en MS2 kiezen 8, 2, 4 of 16 microstappen per stap. Met allebei laag gebruikt hij 8.
