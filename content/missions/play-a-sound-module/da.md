## title

Afspil et lydmodul

## summary

Et lydmodul spiller helt af sig selv, når det har strøm. Et spilleur, en sirene eller en klokke skal kun bruge forsyning og en kontakt.

## complete

Modulet spiller, mens kontakten er tændt. Disse moduler har melodien eller lyden indbygget. VCC giver dem strøm, GND lukker kredsløbet, og kontakten tænder og slukker dem. Skift ud med en sirene, et klokkespil eller en telefonringer, og kredsløbet er det samme.

## step:add-module

Sæt et **lydmodul** i. Et **spilleurmodul** er en god start. Et **tonemodul**, et **sirenemodul**, en **elektrisk klokke**, en **telefonringer** eller et **klokkespilsmodul** duer også. Dets GND-ben sidder ved den sorte ledning. Lad dets VCC-ben stå i en kolonne for sig selv indtil videre.

## step:add-switch

Sæt en **vippekontakt** fra den røde ledning til modulets VCC-ben. Tryk på **Kør**. Vælg kontakten og tænd den. Modulet begynder at spille.

## hint:needs-module

Træk et **lydmodul**, f.eks. et spilleurmodul, fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:module-ground

Modulets GND-ben skal dele kolonne med den sorte ledning.

## hint:needs-switch

Træk en **vippekontakt** fra skuffen **Dele**.

## hint:switch-not-in-chain

Kontakten skal sidde mellem den røde ledning og modulets VCC-ben. Det ene kontaktben deler kolonne med hver af dem.

## hint:module-current

Modulet får ikke den rigtige strøm endnu.

## hint:module-silent

Der løber ingen strøm. Vælg kontakten og tænd den.

## deeper:inside-the-module

Hvert modul er et lille print med sin egen chip. Det spiller den samme lyd, så længe det har strøm. Indeni trækker en modstandslignende belastning en jævn strøm. Ved 5 V tager et modul med en belastning på 250 Ω ca.

$$ I = 5 V / 250 Ω = 20 mA $$

Så en kontakt og et lille batteri er alt, hvad det skal bruge.
