<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804** to 8-bitowy przetwornik analogowo-cyfrowy (ADC). Zamienia napięcie między VIN(+) a VIN(−) na liczbę od 0 do 255 i wystawia wszystkie osiem bitów naraz na pinach od DB0 do DB7. To wyjście równoległe: bez magistrali, po prostu osiem przewodów.

To układ z 20 pinami, zasilany z 5 V. Trzy linie sterujące rozmawiają z płytką. Impuls na **WR** rozpoczyna pomiar, **INTR** przechodzi w stan NISKI, gdy pomiar jest gotowy, a ściągnięcie **RD** w stan NISKI wystawia liczbę na piny danych. Do tego wszystkiego **CS** musi być w stanie NISKIM. VREF/2 ustala pełny zakres: niepodłączony ma połowę VCC, więc 5 V daje odczyt 255. Zegar pochodzi z rezystora i kondensatora na CLK R i CLK IN, a jeden pomiar trwa około 100 µs.

Pokazuje, jak przetwornik przekazuje swój wynik. Gdy WR połączysz z INTR, a CS i RD z masą, działa sam, a diody LED na pinach danych liczą w górę, gdy napięcie rośnie. Jego wyjścia dochodzą do 5 V, a to za dużo dla płytki 3,3 V.
