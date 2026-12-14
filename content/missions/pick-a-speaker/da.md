## title

Vælg en højttaler

## summary

En højttaler er en spole af ledning. En på 4 Ω, 8 Ω eller 16 Ω har brug for en modstand, så 555'eren kan drive den.

## complete

Din højttaler spiller en tone. 100 Ω-modstanden begrænser strømmen, så timeren kan drive spolen. En 4 Ω-højttaler ville trække mere strøm og en 16 Ω mindre, for spolen er det eneste, der begrænser den. Højttalerens størrelse ændrer, hvor høj den er, ikke hvor høj tonen er.

## step:add-resistor

555-timeren er klar og laver en tone. Tilføj en **modstand** fra timerens udgang (ben 3) til en ledig kolonne. Vælg den, og sæt **Modstand** til 100 Ω.

## step:add-speaker

Tilføj en **højttaler** fra modstandens frie ben til minusskinnen. En **16 Ω-højttaler** er en god start. En **4 Ω-højttaler**, en **minihøjttaler** eller den almindelige højttaler duer også. Dens +-ben går til modstanden. Tryk på **Kør**.

## hint:needs-resistor

Træk en **modstand** fra skuffen **Dele**, og sæt den til 100 Ω.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:resistor-not-on-output

Det ene ben på modstanden skal dele kolonne med timerens udgang, ben 3.

## hint:needs-speaker

Træk en **højttaler** fra skuffen **Dele**.

## hint:speaker-not-in-chain

Kæden skal gå sådan: ben 3, modstanden, højttalerens +-ben, højttalerens −-ben, minusskinnen.

## hint:keep-running

Lad kredsløbet køre lidt længere.

## hint:no-sound

Der løber næsten ingen strøm i højttaleren. Tjek højttalerens ben og modstanden.

## hint:stuck-on

Der løber strøm hele tiden. Tjek, at timeren har sin kondensator.

## deeper:coil-and-resistor

Ved jævnstrøm er en højttaler bare sin spole. 100 Ω-modstanden og 16 Ω-spolen sidder i serie, så når udgangen er høj

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

En 4 Ω-højttaler ville trække cirka 41 mA her. Modstanden står for det meste af begrænsningen, så en lille spole alene ville trække for meget strøm fra timeren.
