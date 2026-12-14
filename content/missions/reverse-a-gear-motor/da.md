## title

Vend en gearmotor

## summary

En H-bro-chip, som SN754410 eller L293D, lader en motor dreje begge veje. To kontakter vælger frem eller tilbage.

## complete

Chippen bytter om på motorens to tilslutninger for dig. Den ene kontakt sender strøm gennem motoren den ene vej, og den anden sender den den anden vej. En H-bro-chip som SN754410 eller L293D er sådan, de fleste legetøjsbiler og robotter kører baglæns.

## step:add-driver

Sæt en **H-bro-driverchip** i. En **SN754410** er en god start; en **L293D** er den samme indeni. Sæt den på tværs af midterkløften. Dens ben 1, 8 og 16 går ved den røde ledning og dens ben 4 ved den sorte ledning. Ben 2 og 7 går til de to kontakter.

## step:add-motor

Sæt en **gearmotor** mellem chippens ben 3 og 6. Tryk på **Kør**, vælg den venstre kontakt og sæt flueben ved **Kontakt tændt**: motoren drejer fremad.

## step:go-backwards

Sluk den venstre kontakt. Vælg den højre kontakt og sæt flueben ved **Kontakt tændt**. Strømmen gennem motoren løber den anden vej, så den drejer baglæns.

## tip:go-backwards

Sluk den venstre kontakt, vælg derefter den højre kontakt og sæt flueben ved **Kontakt tændt**.

## hint:needs-driver

Træk en **SN754410** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:enable-not-high

Ben 1 (enable-benet) skal dele kolonne med den røde ledning.

## hint:power-not-high

Ben 16 skal dele kolonne med den røde ledning.

## hint:ground-not-low

Ben 4 skal dele kolonne med den sorte ledning.

## hint:input-not-on-button

Ben 2 skal dele kolonne med den venstre kontakt.

## hint:needs-motor

Træk en **gearmotor** fra skuffen **Dele**.

## hint:motor-not-on-out1

Motorens +-ben skal dele kolonne med chippens ben 3.

## hint:motor-not-on-out2

Motorens −-ben skal dele kolonne med chippens ben 6.

## hint:forward-current

Motoren får ikke den rigtige strøm endnu.

## hint:motor-still

Motoren drejer ikke. Vælg den venstre kontakt og sæt flueben ved **Kontakt tændt**.

## hint:backward-volts

Motoren drejer ikke baglæns endnu.

## hint:wrong-way

Motoren drejer stadig fremad. Sluk den venstre og tænd den højre.

## deeper:the-h

Chippen har fire kontakter rundt om motoren, tegnet som bogstavet H. Luk øverst til venstre og nederst til højre, og strømmen går den ene vej gennem motoren. Luk det andet par, og den går den anden vej.

## deeper:two-chips

L293D og SN754410 har de samme ben. SN754410 kan tåle lidt mere strøm og taber lidt mindre spænding. Så du kan bytte den ene ud med den anden.
