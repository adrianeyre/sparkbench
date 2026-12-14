## title

Spil på et keyboard

## summary

Et keyboardmodul har otte tangenter. Forbind en knap fra + til et tangentben, og den tangent spiller sin tone.

## complete

Et tryk på en knap forbinder dens tangentben med +, og modulet spiller den tone. K1 spiller C og K3 spiller E. En svag modstand inde i hver tangent holder den på 0 V, indtil du trykker. Forbind alle otte tangenter, og du har et lille klaver.

## step:add-keyboard

Tilføj et **Tastaturmodul**. Dets VCC-ben går til den røde ledning og dets GND-ben til den sorte ledning. Tangentbenene kan indtil videre sidde i hver sin kolonne.

## step:add-c-key

Tilføj en **trykknap** fra den røde ledning til keyboardets **K1**-ben. Tryk på **Kør**, vælg så knappen og brug **Tryk og hold**. Modulet spiller C.

## step:add-e-key

Tilføj en anden **trykknap** fra den røde ledning til **K3**-benet. Tryk på **Kør**, og hold denne knap: modulet spiller E.

## hint:needs-keyboard

Træk et **Tastaturmodul** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:keyboard-power

Modulets VCC-ben skal dele kolonne med den røde ledning.

## hint:keyboard-ground

Modulets GND-ben skal dele kolonne med den sorte ledning.

## hint:needs-c-button

Træk en **trykknap** fra skuffen **Dele**.

## hint:c-key-low

K1-tangenten er stadig lav. Hold knappen nede med **Tryk og hold**, og tjek, at den forbinder + med K1.

## hint:needs-e-button

Træk en anden **trykknap** fra skuffen **Dele**.

## hint:e-key-low

K3-tangenten er stadig lav. Hold den anden knap nede, og tjek, at den forbinder + med K3.

## deeper:eight-keys

De otte tangenter spiller C, D, E, F, G, A, B og høj C. Vælg modulet og skift **Oktav** for at spille højere eller lavere. Tryk på to tangenter på én gang, og modulet spiller kun én tone, som en simpel synthesizer.
