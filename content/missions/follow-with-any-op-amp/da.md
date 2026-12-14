## title

Følg med en vilkårlig operationsforstærker

## summary

Mange enkelte operationsforstærkere gør det samme job. Brug en vilkårlig til at kopiere et drejeknaps spænding og tænde en LED.

## complete

Din følger virker. Operationsforstærkeren kopierer drejeknappens spænding til sit udgangsben, og LED'en henter sin strøm fra operationsforstærkeren og ikke fra knappen. En 741, en TL071, en OP07 eller en CA3140 ville alle kunne gøre dette job.

## step:add-op-amp

Tilføj en enkelt **operationsforstærker**. Den klassiske **741** er en god start. En **TL071**, **OP07** eller **CA3140** duer også. Dens +indgang sættes ved knappens midterben. Tilføj så en **Ledning** fra dens udgang til dens −indgang. Det er **feedback**. Tryk på **Kør**. Udgangen kopierer knappen: cirka 4,5 V.

## step:add-led

Tilføj en **LED** fra 330 Ω-modstanden til den sorte ledning. Dens lange ben vender mod modstanden. Vælg knappen og sæt **Knapposition** til 0,7. Tryk på **Kør**. Udgangen kopierer stadig knappen, og LED'en lyser.

## hint:needs-op-amp

Træk en enkelt operationsforstærker fra skuffen **Dele**. En 741 er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:no-power

Operationsforstærkerens +forsyningspin skal dele kolonne med den røde ledning. Dens −forsyningspin går til den sorte ledning.

## hint:input-not-on-knob

Operationsforstærkerens +indgang skal dele kolonne med knappens midterben, sleberen.

## hint:no-feedback

Forbind operationsforstærkerens udgang med dens −indgang med en Ledning.

## hint:output-wrong

Udgangen kopierer ikke knappen. Tjek feedback-Ledningen, og at **Knapposition** står i midten.

## hint:led-not-on-output

Modstanden og LED'en skal danne en kæde fra operationsforstærkerens udgang til den sorte ledning. LED'ens lange ben vender mod modstanden.

## hint:output-sags

Udgangen er ikke cirka 6,3 V. Sæt knappens **Knapposition** til 0,7, og tjek, at LED'en ikke er koblet direkte til knappen.

## hint:led-current

LED'en gør ikke, hvad den skal, endnu.

## hint:led-dim

LED'en er svag. Drej knappen op til 0,7 og tryk på **Kør**.

## deeper:single-chips

Disse chips har alle én operationsforstærker indeni og de samme ben. De er forskellige indeni. 741'eren er den gamle klassiker. TL071 og CA3140 har meget høj indgangsmodstand, så de belaster næsten ikke knappen. OP07 er lavet til små fejl, så den holder sig nøjagtig. Til en LED og en knap virker de alle.
