## title

Darllen cerrynt modur gydag ACS712

## summary

Mae ACS712 yn cario cerrynt llwyth ac yn rhoi foltedd sy'n ei ddilyn. Mae bwrdd yn darllen y foltedd hwnnw ac yn cyfrifo'r cerrynt.

## complete

Mae dy fesurydd cerrynt yn gweithio. Mae holl gerrynt y modur yn llifo drwy'r ACS712. Mae ei Bin OUT yn gorffwys ar hanner y cyflenwad, 2.5 V, ac yn symud 185 mV am bob amper. Mae'r bwrdd yn darllen OUT ar ei Bin A0 ac yn cyfrifo'r miliamperau.

## step:add-motor

Mae'r **synhwyrydd cerrynt ACS712** eisoes ar y Fainc, wedi'i wifro i'r bwrdd. Mae ei IP+ ar y wifren goch ac mae ei IP− yn aros am lwyth. Ychwanega **fodur DC**. Mae ei goes + yn mynd yn y golofn lle mae Gwifren IP− yr ACS712 yn gorffen. Mae ei goes − yn mynd wrth y wifren ddu.

## step:run-motor

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Mae'r modur yn cychwyn ac mae'r bwrdd yn argraffu ei gerrynt mewn miliamperau.

## tip:run-motor

Gwasga **Rhedeg** ac agor y **Monitor Serial**.

## hint:needs-motor

Llusga **fodur DC** o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Wifren sy'n eu huno.

## hint:motor-not-on-ipm

Rhaid i goes + y modur rannu colofn â phen Gwifren IP− yr ACS712.

## hint:motor-not-to-minus

Rhaid i goes − y modur rannu colofn â'r wifren ddu.

## hint:out-not-on-a0

Rhaid i Wifren OUT yr ACS712 gyrraedd Pin **A0** y bwrdd. Mae eisoes wedi'i wifro: paid â'i symud.

## hint:no-reading

Dydy'r bwrdd ddim wedi argraffu unrhyw ddarlleniad. Gwasga **Rhedeg** a gwiria fod y modur yn ei le.

## hint:motor-turns

Dydy cerrynt y modur ddim yn gywir eto.

## hint:motor-not-fed

Does dim cerrynt yn cyrraedd y modur. Gwiria fod y ddwy goes yn y colofnau cywir.

## deeper:half-supply

Gall y synhwyrydd fesur cerrynt y ddwy ffordd, felly mae sero cerrynt yng nghanol ei amrediad: 2.5 V. Mae rhan 5 A yn symud 185 mV am bob amper, o tua 1.6 V ar −5 A i 3.4 V ar +5 A. Mae bwrdd â darllenydd 10-did yn gweld camau o tua 26 mA.
