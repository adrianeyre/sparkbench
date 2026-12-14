## title

En tid med en hvilken som helst filmkondensator

## summary

En motstand og en kondensator bestemmer en tid. Hvilken som helst kondensator som kan settes inn begge veier, går fint.

## complete

Kondensatoren nådde omtrent to tredeler av batterispenningen etter omtrent 0,1 s. Det er R × C = 100 kΩ × 1 µF. En polyester-, polypropylen- eller MLCC-kondensator gir den samme tiden. Bipolare, keramiske, glimmer- og X2-kondensatorer virker også, hvis du gir dem en størrelse de finnes i. De kan settes inn begge veier.

## step:add-resistor

Legg til en **motstand** fra den røde ledningen til en tom kolonne. Velg den og sett **Motstand** til 100 kΩ.

## step:add-capacitor

Legg til en **polyesterfilmkondensator** fra motstandens frie kolonne til −. Den kan settes inn begge veier. En **polypropylenkondensator** eller **flerlags keramisk kondensator** går også an. Sett **Kapasitans** til 1 µF. Trykk på **Kjør**. Kondensatoren fylles på omtrent en tidel av et sekund.

## hint:needs-resistor

Dra en motstand fra skuffen **Deler** til brettet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:resistor-not-fed

Den ene enden av motstanden må dele kolonne med den røde ledningen.

## hint:needs-capacitor

Dra en kondensator som kan settes inn begge veier fra skuffen **Deler**. En polyester er fin.

## hint:capacitor-not-in-place

Kondensatoren går fra motstandens frie kolonne til −.

## hint:fill-time

Kondensatoren fylles ikke på den tiden vi forventer.

## hint:too-soon

Den fylte seg for fort. Er **Kapasitans** 1 µF, og er motstanden 100 kΩ?

## hint:too-late

Den fylte seg for sakte. Er **Kapasitans** 1 µF, og er motstanden 100 kΩ?

## deeper:time-constant

**Tidskonstanten** er R × C = 100 000 Ω × 0,000001 F = 0,1 s. Etter én tidskonstant når en kondensator 63 % av forsyningen: 0,63 × 9 V ≈ 5,7 V. En filmkondensator holder verdien godt, så tiden holder seg stabil.
