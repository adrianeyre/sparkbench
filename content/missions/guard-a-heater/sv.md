## title

Skydda ett värmeelement med en automatsäkring

## summary

Sätt en automatsäkring (MCB) i fasledaren till ett värmeelement, med en märkström som passar.

## complete

Automatsäkringen bär hela värmeelementets 8,7 A. Dess märkström är högre, så den förblir på. Om strömmen någonsin gick långt över märkströmmen skulle den lösa ut. Arbeta aldrig på riktig nätspänning: det här är en simulering.

## step:wire-the-mcb

Lägg till en **automatsäkring**. Koppla matningens L till dess **in**-plint, och dess **out**-plint till värmeelementets L.

## step:pick-a-rating

Välj automatsäkringen och kontrollera att märkströmmen är minst 10 A. Värmeelementet drar ungefär 8,7 A. Tryck på **Kör**.

## tip:wire-the-mcb

Automatsäkringen sitter i fasledaren, före värmeelementet.

## tip:pick-a-rating

Ändra automatsäkringens inställning för märkström om det behövs, och tryck sedan på Kör.

## hint:mcb-in

Koppla matningens L till automatsäkringens in-plint.

## hint:mcb-out

Koppla automatsäkringens out-plint till värmeelementets L.

## hint:rating-low

Märkströmmen är för liten för värmeelementet. Ställ automatsäkringen på 10 A eller mer.

## hint:heater-cold

Värmeelementet drar inte sin ström. Körs kretsen?

## deeper:mcb-curve

En automatsäkring löser inte ut i samma ögonblick som den passerar märkströmmen. Strax över behöver den många sekunder för att bli varm och lösa ut. En stor kortslutning får den att lösa ut direkt. Då kan ett värmeelement slås på utan krångel, men en ledning blir ändå inte varm.
