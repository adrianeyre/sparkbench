<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **RGB-LED-matrisen** har 64 färg-LED i en 8 gånger 8-ruta, alla på en datatråd.

LED:erna är kedjade i rader. I en serpentinmatris går varannan rad baklänges, som en orm. I en radvis matris går varje rad åt samma håll. Ditt Program måste veta vilket, för att sätta en pixel på rätt plats.

Vid full vit färg kan hela matrisen dra nästan 4 A, så använd en separat 5 V-matning för starka bilder.
