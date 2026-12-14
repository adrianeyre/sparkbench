<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **sensorshield** är en Shield som gör det lätt att koppla in saker. Den staplas ovanpå ett kort i Uno- eller Mega-stil och tar ut varje digitalt och analogt stift som en kolumn med tre stift: **G** (jord), **V** (+5V) och **S** (signalstiftet).

Ett servo, eller en sensormodul med en ledning med tre trådar, kopplas direkt in i en kolumn: dess jord-, ström- och signaltrådar hamnar alla på rätt ställe. Det finns inget kopplingsdäck och inga lösa bygelkablar att koppla fel.

Shielden har inga egna chip. S i kolumn 9 är helt enkelt stift 9 på kortet under, så ditt program använder samma stiftnummer som vanligt.
