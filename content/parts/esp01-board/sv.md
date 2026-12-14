<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **modul i ESP-01-stil** är ett pyttelitet kort som är lite mer än ett ESP8266-wifichip, dess flashminne och en antenn tryckt i koppar. Den går på 3,3 V och har bara åtta stift i två rader: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 och GPIO 2.

Den har inget USB-uttag, ingen spänningsregulator och ingen egen återställningskrets. Koppla CH_PD (chipaktivering) till 3,3 V, annars startar den aldrig, och ge den aldrig 5 V. Dess blå lysdiod sitter på TX-stiftet och lyser när det stiftet är LÅG. Två stiftrader så tätt ihop passar inte i ett kopplingsdäck, så den ligger på Arbetsbänken och du kopplar varje stift.

Använd den för att ge en liten pryl wifi: en knapp på GPIO 0 eller en lysdiod på GPIO 2 som rapporterar till nätverket, programmerad i C. I Sparkbench är nätverket ett låtsasnätverk inne i din webbläsare.
