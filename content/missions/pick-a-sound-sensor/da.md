## title

Vælg en lydsensor

## summary

Et lydsensormodul hæver sin udgang, når det hører en høj lyd. Brug det til at få en LED til at blinke, når du klapper.

## complete

Dit klapelys virker. Modulets mikrofon lytter, og OUT går højt, når lyden overstiger dens niveau. LED'en lyser, mens OUT er høj. En knocksensor er bygget til at høre et bank på en overflade og trækker i stedet sin udgang lavt, så dens LED ville gå den anden vej.

## step:add-module

Tilføj et **lydsensor**-modul. **Lydsensor** eller **Stort lydsensormodul** duer. Dens VCC går ved den røde ledning, dens GND ved den sorte ledning og dens OUT ved 330 Ω-modstanden. Tryk på **Kør**. Der er stille i rummet, så LED'en forbliver mørk.

## step:clap

Vælg modulet, og sænk **Stilhed** til 10 %, som om nogen klappede. LED'en lyser.

## tip:clap

Vælg modulet, og skub så **Stilhed** ned, mens kredsløbet kører.

## hint:needs-module

Træk et **lydsensor**-modul fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:vcc-not-to-plus

Modulets VCC skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Modulets GND skal dele kolonne med den sorte ledning.

## hint:out-not-to-led

Modulets OUT skal dele kolonne med 330 Ω-modstanden.

## hint:led-dark

LED'en lyser, men der er stille i rummet. Tjek, at OUT ikke er forbundet til den røde ledning.

## hint:led-lit-early

LED'en lyser, men der er stille i rummet. Tjek, at OUT ikke er forbundet til den røde ledning.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:too-quiet

LED'en er stadig mørk. Vælg modulet, og sænk **Stilhed** til 10 %.

## deeper:sensitivity-dial

Et rigtigt lydmodul har en lille skive, der bestemmer, hvor høj en lyd skal være. Her står **Stilhed**-stimulus for lydniveauet: lav stilhed betyder høj støj. Lydsensoren skifter ved 40 %, den store ved 60 % og knocksensoren ved 20 %.
