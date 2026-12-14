<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-fjärrkontroll** är en liten handhållen fjärrkontroll med 21 knappar. En knappcell inuti matar den, och en infraröd LED i spetsen skickar ljuset. Den ligger på Arbetsbänken bredvid kopplingsdäcket, utan något att koppla.

Håll ner en knapp under en Körning så skickar fjärrkontrollen den knappens **IR-meddelande** i NEC-koden. Meddelandet bär fjärrkontrollens Inställning **Adress** (0 om du inte ändrar den) och knappens kommando. Fortsätt hålla så skickar den en kort upprepningskod var 108:e ms, tills du släpper. Varje IR-mottagare som inte är övertäckt hör den.

Du kan klicka eller trycka på knapparna, eller använda tangentbordet medan fjärrkontrollen är markerad. Siffrorna är 0 till 9, och de andra knapparna har bokstäver: håll muspekaren över en knapp för att se dess genväg.

Varje knapp skickar sitt eget kommandonummer, samma som en vanlig satsfjärrkontroll. Power är 0x45, Mode 0x46 och Mute 0x47. Volym ner är 0x44, Up 0x40 och Volym upp 0x43. Vänster är 0x07, OK 0x15 och Höger 0x09. Ner är 0x19 och Back 0x0D. Siffrorna är 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 och 9 = 0x4A.

Använd den för att välja färger på en lampa, styra en robot eller flytta dig genom en meny på en skärm.
