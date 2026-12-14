<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Ble mae'r llinell?

## summary

Gosoda arae synhwyrydd llinell o dan y robot. Mae'n gweld ar ba ochr mae'r llinell ddu, ac mae'r robot yn troi tuag ati.

## complete

Daeth dy robot o hyd i'r llinell a'i dilyn hi i'r diwedd. Ar y dechrau, dim ond y synhwyrydd i'r chwith o'r canol oedd yn gweld y tâp. Stopiodd y Rhaglen yr olwyn chwith, felly trodd y robot i'r chwith ar y llinell.

## step:add-array

Ychwanega'r **arae synhwyrydd llinell 5 sianel**. Mae ei bum synhwyrydd mewn rhes o dan flaen y robot. Mae pob allbwn yn mynd yn HIGH uwchben llinell ddu. Mae ei Wifrau i'r bwrdd yno'n barod.

## step:find-the-line

Agora'r **Arena** a gwasga **Rhedeg**. Mae'r robot yn dechrau ychydig i'r dde o'r llinell. Dylai droi i'r chwith ar y llinell, yna ei dilyn hi i'r ardal nod ar y diwedd.

## tip:find-the-line

Dewisa **Arena** uwchben y Fainc, yna gwasga **Rhedeg**. Os wyt ti'n dechrau rhedeg ar y Fainc, mae'r robot yn aros wedi'i godi, felly all e ddim gyrru. Os yw hynny'n digwydd, gwasga **Ailosod** a rhedeg eto yn yr Arena.

## hint:needs-array

Ychwanega'r arae synhwyrydd llinell 5 sianel o'r drôr rhannau.

## hint:array-unpowered

Rhaid i VCC yr arae gysylltu â 5V y bwrdd. Rho'r arae lle mae'r Awgrym yn ei dangos.

## hint:left-not-on-board

Rhaid i allbwn D2 yr arae gysylltu â phin 3 y bwrdd. Rho'r arae lle mae'r Awgrym yn ei dangos.

## hint:middle-not-on-board

Rhaid i allbwn D3 yr arae gysylltu â phin 10 y bwrdd. Rho'r arae lle mae'r Awgrym yn ei dangos.

## hint:right-not-on-board

Rhaid i allbwn D4 yr arae gysylltu â phin 11 y bwrdd. Rho'r arae lle mae'r Awgrym yn ei dangos.

## hint:missed-the-end

Wnaeth y robot ddim cyrraedd diwedd y llinell. Gwiria fod y Rhedeg yn yr Arena.

## hint:lost-the-line

Gyrrodd y robot oddi ar y llinell. Gwiria Wifrau'r arae: rhaid i'r synhwyrydd chwith fynd i bin 3 a'r un de i bin 11.

## deeper:infrared-reflection

Mae gan bob synhwyrydd LED isgoch a synhwyrydd golau ochr yn ochr. Mae tâp gwyn a llawr golau yn anfon y rhan fwyaf o'r golau yn ôl. Mae tâp du yn ei amsugno. Mae cymharydd ar yr arae yn troi pob darlleniad yn HIGH (tywyll) neu LOW (golau). Mae'r bwlyn **Sensitifrwydd** yn gosod lle mae'n newid.
