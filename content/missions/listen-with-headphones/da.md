## title

Lyt med hovedtelefoner

## summary

Øresnegle og hovedtelefoner er så følsomme, at et svagt signal er nok. En modstand holder 555'eren i sikkerhed.

## complete

Du kan høre tonen i dine hovedtelefoner. 1 kΩ-modstanden holder strømmen lav, omkring 5 mA, hvilket er rigeligt til en 16 Ω hovedtelefonspole. En summer ville forblive tavs med så lidt. En så let spole giver lyd selv af et lille skub.

## step:add-resistor

555-timeren er klar og laver en tone. Tilføj en **modstand** fra timerens udgang (ben 3) til en ledig kolonne. Dens værdi på 1 kΩ er helt rigtig.

## step:add-phones

Tilføj **hovedtelefoner** fra modstandens frie ben til −-skinnen. En **øresnegl** duer også. +-benet går til modstanden. Tryk på **Kør**.

## hint:needs-resistor

Træk en **modstand** fra skuffen **Dele**. Dens værdi er 1 kΩ.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:resistor-not-on-output

Det ene ben på modstanden skal dele kolonne med timerens udgang, ben 3.

## hint:needs-phones

Træk **hovedtelefoner** eller en **øresnegl** fra skuffen **Dele**.

## hint:phones-not-in-chain

Kæden skal gå: ben 3, modstanden, hovedtelefonernes +-ben, hovedtelefonernes −-ben, −-skinnen.

## hint:keep-running

Lad kredsløbet køre lidt længere.

## hint:no-sound

Der løber næsten ingen strøm. Tjek hovedtelefonernes ben og modstanden.

## hint:stuck-on

Der løber strøm hele tiden. Tjek, at timeren har sin kondensator.

## deeper:sensitive-coil

Hovedtelefoner er 16 Ω, og en øresnegl er omkring 32 Ω. Med 1 kΩ-modstanden er strømmen

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Spændingen over hovedtelefonerne er kun omkring 70 mV. En så let spole flytter en lille membran, og det er alt, dit øre behøver.
