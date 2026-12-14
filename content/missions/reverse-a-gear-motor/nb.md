## title

Reverser en girmotor

## summary

En H-bro-brikke, som SN754410 eller L293D, lar en motor snurre begge veier. To brytere velger fremover eller bakover.

## complete

Brikken bytter om de to tilkoblingene på motoren for deg. Den ene bryteren sender strøm gjennom motoren den ene veien, og den andre sender den den andre veien. En H-bro-brikke som SN754410 eller L293D er måten de fleste lekebiler og roboter kjører bakover på.

## step:add-driver

Sett inn en **H-bro-driverbrikke**. En **SN754410** er en god start; en **L293D** er lik inni. Sett den over midtgapet. Pinne 1, 8 og 16 går ved den røde ledningen og pinne 4 ved den svarte ledningen. Pinne 2 og 7 går til de to bryterne.

## step:add-motor

Sett inn en **girmotor** mellom pinne 3 og 6 på brikken. Trykk på **Kjør**, velg den venstre bryteren og kryss av for **Bryter på**: motoren snurrer fremover.

## step:go-backwards

Slå den venstre bryteren av. Velg den høyre bryteren og kryss av for **Bryter på**. Strømmen gjennom motoren går den andre veien, så den snurrer bakover.

## tip:go-backwards

Slå den venstre bryteren av, velg så den høyre bryteren og kryss av for **Bryter på**.

## hint:needs-driver

Dra en **SN754410** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:enable-not-high

Pinne 1 (enable-pinnen) må dele kolonne med den røde ledningen.

## hint:power-not-high

Pinne 16 må dele kolonne med den røde ledningen.

## hint:ground-not-low

Pinne 4 må dele kolonne med den svarte ledningen.

## hint:input-not-on-button

Pinne 2 må dele kolonne med den venstre bryteren.

## hint:needs-motor

Dra en **girmotor** fra skuffen **Deler**.

## hint:motor-not-on-out1

+-benet på motoren må dele kolonne med pinne 3 på brikken.

## hint:motor-not-on-out2

−-benet på motoren må dele kolonne med pinne 6 på brikken.

## hint:forward-current

Motoren får ikke riktig strøm ennå.

## hint:motor-still

Motoren snurrer ikke. Velg den venstre bryteren og kryss av for **Bryter på**.

## hint:backward-volts

Motoren snurrer ikke bakover ennå.

## hint:wrong-way

Motoren snurrer fortsatt fremover. Slå den venstre av og den høyre på.

## deeper:the-h

Brikken har fire brytere rundt motoren, tegnet som bokstaven H. Lukk øverst til venstre og nederst til høyre, og strømmen går én vei gjennom motoren. Lukk det andre paret, og den går den andre veien.

## deeper:two-chips

L293D og SN754410 har de samme pinnene. SN754410 tåler litt mer strøm og taper litt mindre spenning. Så du kan bytte den ene med den andre.
