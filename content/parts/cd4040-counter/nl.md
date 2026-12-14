<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4040** is een binaire teller met 12 trappen. Hij telt elke keer dat CLK van hoog naar laag gaat.

Q1 verandert bij elke telling, Q2 bij elke tweede, Q3 bij elke vierde, en zo verder tot Q12. Lees Q1 tot Q12 als binair getal en je krijgt de telling, tot 4095.

Elke uitgang gaat half zo snel als de vorige, dus hij kan ook een klok vertragen: Q4 is de klok ÷ 16.

Een hoog op RST zet hem terug op 0. Het is een CMOS-chip die op 3 V tot 15 V werkt. Verbind ingangen die je niet gebruikt met −.
