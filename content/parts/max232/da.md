<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **MAX232** er en chip, der lader et board tale med en gammel RS-232-seriel port. Et boards serielle linje er 0 V og 5 V. En RS-232-linje svinger fra ca. −8 V til +8 V, og den er vendt på hovedet: I hvile er den −8 V.

Chippen laver de høje spændinger fra 5 V. Den bruger fire 1 µF-kondensatorer som ladningspumpe. Sæt dem på C1+ og C1−, C2+ og C2−, V+ og V−.

T1IN tager boardets TX, og T1OUT sender det ud som RS-232. R1IN tager en RS-232-linje, og R1OUT giver den til boardets RX.

To MAX232-chips ryg mod ryg lader to boards tale sammen over et langt kabel.
