## title

Halve trin på en DRV8825

## summary

En DRV8825 kan tage mindre trin, når du sætter dens M0-ben højt. Forbind den til 5 V og tæl omdrejningerne.

## complete

M0 højt sætter DRV8825 i halvtrinstilstand: 400 trin giver én omdrejning. Motoren går mere jævnt, og programmet talte omdrejningerne på Serial-monitoren. DRV8825 laver sin egen logikforsyning ud fra motorens 12 V, så den behøver ingen VDD-ledning.

## step:add-driver

Tilføj en **DRV8825-driver**. Dens STEP- og DIR-ben går til boardets ben 3 og 4. Dens VMOT-ben går ved den røde ledning og dens GND-ben ved den sorte ledning. Dens fire spoleben går til NEMA 17.

## step:join-m0

Tilføj en Ledning fra driverens **M0**-ben til boardets **5V**-ben. Tryk på **Kør**: Serial-monitoren tæller omdrejningerne, og motoren tager halve trin.

## hint:needs-driver

Træk en **DRV8825-driver** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:step-not-on-pin

Driverens STEP skal dele kolonne med boardets ben 3.

## hint:dir-not-on-pin

Driverens DIR skal dele kolonne med boardets ben 4.

## hint:vmot-not-to-plus

Driverens VMOT skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Driverens GND skal dele kolonne med den sorte ledning.

## hint:m0-not-high

Driverens M0 skal forbindes med en Ledning til boardets 5V-ben.

## hint:motor-current

Motoren får ikke den rigtige strøm endnu.

## hint:motor-still

Der kommer ingen strøm frem til motoren. Tjek, at de fire spoleben mødes med NEMA 17.

## hint:no-turns

Omdrejningstallet har ikke nået 1 endnu. Lad den køre lidt længere.

## deeper:m-pins

De tre ben M0, M1 og M2 vælger trinstørrelsen. Alle lave er hele trin. M0 høj er halve trin. Flere ben høje giver kvart, ottendedel, sekstendedel og toogtredivtedel trin. Hver halvering giver dobbelt så mange trin for én omdrejning.
