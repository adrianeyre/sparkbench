<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HCT393 binaire teller** bevat twee losse 4-bits tellers. Elke telt de pulsen op zijn klokingang binair, van 0 tot 15, en begint dan weer bij 0.

Het is een chip met 14 pinnen en een inkeping aan de kant van pin 1. Elke teller heeft een klokingang, een resetpin die hem terugzet naar 0 als hij hoog wordt gemaakt, en vier uitgangen. De telling gaat omhoog als de klok van hoog naar laag valt. HCT-chips werken op 5 V en accepteren TTL-signaalniveaus.

Elke uitgang loopt half zo snel als de vorige, dus hij is handig om een klok te delen.
