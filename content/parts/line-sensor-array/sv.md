<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **5-kanalig linjesensorlist** är ett kort med fem reflexsensorer i rad längs framkanten, alla blickande nedåt. Var och en lyser infrarött ljus mot golvet och mäter hur mycket som kommer tillbaka, så att en robot kan se var en mörk linje är under den: till vänster, i mitten eller till höger.

Varje kanal har två utgångar. Dess analoga utgång (A1 till A5) är en spänning som stiger över en mörk yta och faller över en ljus. Dess digitala utgång (D1 till D5) kommer från en komparator: den går hög över en mörk linje och låg över ett ljust golv, och kanalens lilla LED tänds medan den ser en ljus yta. Den blå trimmern ställer in känsligheten: vrid upp den så räknas fler ytor som mörka. Mata den från 3,3 V eller 5 V; utgångarna svänger upp till matningen.

Den används på linjeföljande robotar: läs de fem digitala utgångarna för att styra mot linjen, eller de analoga utgångarna för att hitta dess mitt mer exakt.
