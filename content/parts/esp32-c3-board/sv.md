<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i ESP32-C3-stil** är ett pyttelitet 3,3 V-kort byggt kring chipet ESP32-C3. Till skillnad från den större ESP32 har det en enda RISC-V-processorkärna, wifi och Bluetooth LE, och sin egen USB, med en liten keramisk antenn i ena änden.

Det har 13 GPIO-stift, och GPIO 0 till 4 kan läsa analoga spänningar. BOOT-knappen är kopplad till GPIO 9, så ditt Program kan läsa den som en knapp (nedtryckt är LÅG). Dess blå lysdiod sitter på GPIO 8 och lyser när det stiftet är LÅG. Håll 5 V-signaler borta från dess stift.

Använd det, i C eller MicroPython, för små wifiprylar som en dörrklockeknapp som skickar ett meddelande till nätverket. I Sparkbench är nätverket ett låtsasnätverk inne i din webbläsare.
