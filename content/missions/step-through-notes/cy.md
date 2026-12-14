## title

Camu trwy nodau

## summary

Mae dilynydd camau yn chwarae'r nesaf o wyth nodyn ar bob tic cloc. Mae 555 araf yn gwneud y ticiau.

## complete

Mae'r dilynydd yn chwarae nodyn newydd ar bob tic. Mae pob ymyl godi ar CLK yn ei symud ymlaen un cam, ac ar ôl wyth mae'n dechrau eto. Mae'r 555 yn gosod y cyflymder: mae cloc arafach yn chwarae alaw arafach. Newida **Patrwm** i glywed llinell fas.

## step:add-sequencer

Mae cloc 555 yn barod ac yn ticio tua phedair gwaith yr eiliad. Ychwanega **ddilynydd camau**. Mae ei goes VCC yn mynd i'r wifren goch a'i goes GND i'r wifren ddu. Mae ei goes CLK yn mynd i allbwn y 555, pin 3.

## step:run-it

Gwasga **Rhedeg**. Mae pob tic yn chwarae'r nodyn nesaf. Yna dewisa'r dilynydd a gosod **Patrwm** i Llinell fas.

## tip:run-it

Gwasga **Rhedeg**, yna dewisa'r dilynydd a gosod **Patrwm** i Llinell fas.

## hint:needs-sequencer

Llusga **ddilynydd camau** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:sequencer-power

Rhaid i goes VCC y dilynydd rannu colofn â'r wifren goch.

## hint:sequencer-ground

Rhaid i goes GND y dilynydd rannu colofn â'r wifren ddu.

## hint:clock-not-on-output

Rhaid i'r goes CLK rannu colofn ag allbwn y 555, pin 3.

## hint:needs-bassline

Dewisa'r dilynydd a gosod **Patrwm** i Llinell fas.

## hint:keep-running

Cadwa'r Cylched i redeg ychydig yn hirach.

## hint:no-sound

Nid yw'r cloc byth yn mynd yn uchel. Gwiria fod coes CLK y dilynydd ar bin 3.

## hint:stuck-on

Nid yw'r cloc byth yn mynd yn isel. Cadwa'r Cylched i redeg ychydig yn hirach.

## deeper:tempo-from-the-clock

Mae cloc y 555 yn rhedeg ar tua

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Felly mae'r dilynydd yn chwarae tua phedwar nodyn yr eiliad. Defnyddia gynhwysydd llai am alaw gyflymach.
