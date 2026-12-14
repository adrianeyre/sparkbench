## title

Hanner camau ar DRV8825

## summary

Gall DRV8825 gymryd camau llai pan fyddi di'n clymu ei bin M0 yn uchel. Uno ef â 5 V a chyfrif y troeon.

## complete

Mae M0 uchel yn rhoi'r DRV8825 yn y modd hanner cam: mae 400 cam yn gwneud un tro. Mae'r modur yn llyfnach, ac mae'r Rhaglen wedi cyfrif y troeon ar y Monitor Serial. Mae'r DRV8825 yn gwneud ei gyflenwad rhesymeg ei hun o 12 V y modur, felly nid oes angen gwifren VDD arno.

## step:add-driver

Ychwanega **gyrrwr DRV8825**. Mae ei binnau STEP a DIR yn mynd i binnau 3 a 4 y bwrdd. Mae ei bin VMOT yn mynd wrth y wifren goch a'i bin GND wrth y wifren ddu. Mae ei bedwar pin coil yn mynd i'r NEMA 17.

## step:join-m0

Ychwanega Gwifren o bin **M0** y gyrrwr i bin **5V** y bwrdd. Gwasga **Rhedeg**: mae'r Monitor Serial yn cyfrif y troeon, ac mae'r modur yn cymryd hanner camau.

## hint:needs-driver

Llusga **yrrwr DRV8825** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:step-not-on-pin

Mae'n rhaid i STEP y gyrrwr rannu colofn â phin 3 y bwrdd.

## hint:dir-not-on-pin

Mae'n rhaid i DIR y gyrrwr rannu colofn â phin 4 y bwrdd.

## hint:vmot-not-to-plus

Mae'n rhaid i VMOT y gyrrwr rannu colofn â'r wifren goch.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y gyrrwr rannu colofn â'r wifren ddu.

## hint:m0-not-high

Mae'n rhaid i M0 y gyrrwr gael ei gysylltu gan Wifren â phin 5V y bwrdd.

## hint:motor-current

Nid yw'r modur yn cael y cerrynt cywir eto.

## hint:motor-still

Nid oes cerrynt yn cyrraedd y modur. Gwna'n siŵr fod y pedwar pin coil yn cwrdd â'r NEMA 17.

## hint:no-turns

Nid yw nifer y troeon wedi cyrraedd 1 eto. Rhed ychydig yn hirach.

## deeper:m-pins

Mae'r tri phin M0, M1 ac M2 yn dewis maint y cam. Pob un yn isel yw camau llawn. M0 yn uchel yw hanner camau. Mae mwy o binnau'n uchel yn rhoi camau chwarter, wythfed, un ar bymtheg a dau ar bymtheg ar hugain. Mae pob haneru yn rhoi dwywaith cymaint o gamau ar gyfer un tro.
