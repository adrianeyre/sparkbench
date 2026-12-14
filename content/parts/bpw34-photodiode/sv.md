<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **BPW34-fotodiod** är en platt ljussensor med ett stort fyrkantigt fönster. Ljus som faller på den ger en liten ström.

Koppla den bakvänt: katoden (K) till + och anoden (A) via ett motstånd till GND. Då växer dess ström med ljuset. I ett ljust rum är den ungefär 70 µA. Med 10 kΩ blir det ungefär 0,7 V över motståndet, vilket analogRead kan mäta.

Ensam, utan något annat i kretsen, ger den ungefär 0,35 V i starkt ljus, som en pytteliten solcell.

På Arbetsbänken: dra uppåt eller nedåt på den under en Körning för att ändra ljuset.
