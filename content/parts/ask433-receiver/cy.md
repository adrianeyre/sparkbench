<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Y **derbynnydd 433 MHz** yw hanner gwrando'r cyswllt radio 433 MHz. Pan fydd trosglwyddydd 433 MHz ar yr un amledd yn anfon, mae'r derbynnydd yn copïo ei bylsiau i'w Bin DATA, felly mae'r bwrdd sy'n derbyn yn gweld yr un HIGHs a LOWs ag a wnaeth y bwrdd sy'n anfon.

Bwrdd gwyrdd hir ydyw â phedwar Pin: VCC, DATA, DATA a GND (mae'r ddau Bin DATA wedi'u huno). Mae angen 5 V arno: o dan tua 4.5 V nid yw'n clywed dim. Mae ei goil gwyrdd â'r darn pres yn ei diwnio, ac mae ei sglodyn LM358 yn troi'r signal radio gwan yn lefelau rhesymeg glân. Mae gwifren 17 cm ar y twll ANT yn helpu.

Pan nad oes dim yn anfon, mae'r derbynnydd yn troi ei gynnydd i'r eithaf ac mae DATA yn clebran â sŵn ar hap. Dyna pam mae Rhaglen yn defnyddio'r llyfrgell RadioHead (`RH_ASK`): mae'n aros am batrwm cychwyn, yn datgodio'r neges ac yn gwirio ei swm, felly mae'r sŵn yn cael ei anwybyddu. Rhaid i'r anfonwr a'r derbynnydd ddefnyddio'r un cyflymder, fel 2000 did yr eiliad. Mae'n addas ar gyfer clychau drws, teclynnau rheoli o bell a bannau synhwyrydd.
