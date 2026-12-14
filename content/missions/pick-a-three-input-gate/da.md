## title

Vælg en port med tre indgange

## summary

En AND med tre indgange tænder kun en LED, når alle tre knapper holdes nede.

## complete

AND med 3 indgange kræver alle tre knapper. Hold kun to nede, og LED'en forbliver mørk. 74HC10 (NAND) og 74HC27 (NOR) har også tre indgange, men de svarer anderledes.

## step:add-chip

Tre **trykknapper** og deres 10 kΩ-modstande er klar. Tilføj en port-chip med tre indgange hen over det midterste hul. Denne mission bruger AND-udgaven, 74HC11. 74HC10 og 74HC27 hører til i samme gruppe.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør** og hold alle tre knapper nede. LED'en tænder.

## hint:needs-gate

Træk chippen med 3-indgangsporten fra skuffen **Dele** hen til det midterste hul.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Hold alle tre knapper nede, og tjek, at chippen er AND-udgaven (74HC11).

## deeper:wider

En port med flere indgange stiller bare flere spørgsmål. NAND med 3 indgange er kun lav, når alle tre er høje. NOR med 3 indgange er kun høj, når alle tre er lave.
