<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **MAX232** er en brikke som lar et kort snakke med en gammel RS-232-seriellport. Seriellinjen på et kort er 0 V og 5 V. En RS-232-linje svinger fra omtrent −8 V til +8 V, og den er opp ned: hvile er −8 V.

Brikken lager de høye spenningene fra 5 V. Den bruker fire kondensatorer på 1 µF som en ladepumpe. Sett dem på C1+ og C1−, C2+ og C2−, V+ og V−.

T1IN tar TX fra kortet, og T1OUT sender det ut som RS-232. R1IN tar en RS-232-linje, og R1OUT gir den til RX på kortet.

To MAX232-brikker rygg mot rygg lar to kort snakke sammen over en lang kabel.
