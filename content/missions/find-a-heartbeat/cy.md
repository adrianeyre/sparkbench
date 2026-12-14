## title

Dod o hyd i guriad calon

## summary

Mae MAX30102 yn disgleirio golau i flaen bys ac yn gwylio'r golau'n pylu gyda phob curiad calon. Mae bwrdd yn cyfrif y curiadau.

## complete

Mae dy fonitor cyfradd curiad y galon yn gweithio. Mae gwaed yn amsugno mwy o olau bob tro mae'r galon yn ei wthio drwy dy fys. Mae'r MAX30102 yn anfon darlleniadau'r golau i'r bwrdd dros I2C. Mae'r bwrdd yn dod o hyd i'r gostyngiadau, yn amseru'r bwlch rhyngddynt ac yn argraffu'r curiadau y funud.

## step:add-sensor

Ychwanega **synhwyrydd cyfradd curiad y galon MAX30102**. Mae ei VIN yn mynd i bin **5V** y bwrdd a'i GND wrth y wifren ddu. Mae ei SDA yn mynd i **A4** a'i SCL i **A5**.

## step:put-a-finger-on

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Dewisa'r synhwyrydd a throi **Bys ar y synhwyrydd** ymlaen. Ar ôl ychydig o guriadau mae'r bwrdd yn argraffu'r curiadau y funud.

## tip:put-a-finger-on

Gwasga **Rhedeg**, yna dewisa'r synhwyrydd a throi **Bys ar y synhwyrydd** ymlaen.

## hint:needs-sensor

Llusga **synhwyrydd cyfradd curiad y galon MAX30102** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:vin-not-to-5v

Mae'n rhaid i VIN y synhwyrydd rannu colofn â phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y synhwyrydd rannu colofn â'r wifren ddu.

## hint:sda-not-on-a4

Mae'n rhaid i SDA y synhwyrydd rannu colofn â phin **A4** y bwrdd.

## hint:scl-not-on-a5

Mae'n rhaid i SCL y synhwyrydd rannu colofn â phin **A5** y bwrdd.

## hint:no-beats

Nid yw'r bwrdd wedi dod o hyd i guriad eto. Gwasga **Rhedeg**, tro **Bys ar y synhwyrydd** ymlaen ac aros ychydig eiliadau.

## deeper:red-and-infrared

Mae gan y MAX30102 LED coch a LED is-goch. Mae gwaed sy'n cario ocsigen yn eu hamsugno'n wahanol. Gall cymharu'r ddau ddarlleniad ddangos faint o ocsigen mae'r gwaed yn ei gario. Dim ond curiadau o'r golau is-goch mae'r Genhadaeth hon yn eu cyfrif.
