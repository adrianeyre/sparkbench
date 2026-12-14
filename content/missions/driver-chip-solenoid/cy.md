## title

Tanio solenoid o sglodyn

## summary

Mae ULN2803 yn dal wyth switsh transistor a'r deuodau i'w hamddiffyn. Mae un mewnbwn yn tynnu solenoid 12 V i mewn.

## complete

Rwyt ti wedi dal y botwm a thynnodd y solenoid i mewn. Mae'r ULN2803 yn arae o wyth switsh Darlington. Gall pob un dynnu llwyth mawr i'r rheilen −. Mae ei bin COM yn uno deuodau adeiledig i +, felly mae pigyn foltedd y solenoid pan fydd yn diffodd yn cael ei ddal. Doedd dim angen deuod ychwanegol arnat.

## step:add-driver

Ychwanega **sglodyn gyrrwr ULN2803**. Rho ef ar draws y bwlch canol. Mae ei Pin 1 yn mynd wrth y gwrthydd 10 kΩ. Mae ei Pin 9 yn mynd wrth y wifren ddu. Mae ei bin COM, Pin 10, yn mynd wrth y wifren goch.

## step:add-solenoid

Ychwanega **solenoid**. Mae un **12 V** yn iawn ar gyfer y cyflenwad hwn. Mae un goes yn mynd wrth y wifren goch. Mae'r llall yn mynd i Pin 18 y sglodyn. Gwasga **Rhedeg**, dewisa'r botwm a defnyddia **Gwasgu a dal**: mae'r solenoid yn tynnu i mewn.

## hint:needs-driver

Llusga **gyrrwr ULN2803** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:input-not-on-resistor

Mae'n rhaid i Pin 1 rannu colofn â'r gwrthydd 10 kΩ.

## hint:ground-not-low

Mae'n rhaid i Pin 9 rannu colofn â'r wifren ddu.

## hint:com-not-high

Mae'n rhaid i Pin 10 (COM) rannu colofn â'r wifren goch.

## hint:needs-solenoid

Llusga **solenoid** o'r drôr **Rhannau**.

## hint:solenoid-not-to-plus

Mae'n rhaid i un goes solenoid rannu colofn â'r wifren goch.

## hint:solenoid-not-on-chip

Mae'n rhaid i goes arall y solenoid rannu colofn â Pin 18 y sglodyn.

## hint:solenoid-current

Nid yw'r solenoid yn cael y cerrynt cywir eto.

## hint:solenoid-off

Mae'r solenoid yn llonydd. Dewisa'r botwm a defnyddia **Gwasgu a dal**. Gwna'n siŵr fod Pin 9 a Phin 10 y sglodyn wedi'u gwifrau.

## deeper:arrays-of-switches

Mae'r ULN2003 yn dal saith o'r switshis hyn a'r ULN2803 yn dal wyth. Defnyddia un ar gyfer llwyth mawr, neu bob un ar gyfer rhes o lwythi: releiau, lampau neu goiliau stepiwr. Gall pob allbwn sincio tua 500 mA.
