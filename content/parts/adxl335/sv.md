<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335** är en treaxlig accelerometer med analoga utgångar. X, Y och Z är var sin spänning: **1,65 V** när inget drar längs den axeln, och **0,33 V mer för varje g** (upp till ±3 g). När den ligger plant känner Z tyngdkraften (1 g, alltså ungefär 1,98 V) och X och Y visar 1,65 V.

GY-61-kortet har fem stift: VCC, X, Y, Z och GND. Dess spänningsregulator gör att det kan gå på 3 V till 5 V. Ett kort läser varje axel med `analogRead`, så inget bibliotek behövs. Varje utgång har chipets eget motstånd på 32 kΩ bakom sig.

Den passar för lutningsmätare, skakdetektorer och enkla spelkontroller. På en robot i Arenan känner den tyngdkraften när roboten lutar.
