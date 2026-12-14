<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **anemomedr cwpanau** yn mesur cyflymder y gwynt. Mae tri chwpan ar werthyd yn troi yn y gwynt, ac mae magnet ar y werthyd yn cau swits corsen unwaith bob tro. Mae'r swits yn cau unwaith yr eiliad am bob 2.4 km/h o wynt.

Mae ganddo ddwy wifren, A a B: dau ben y swits. Gwifrwch un i Bin bwrdd wedi'i osod fel INPUT_PULLUP a'r llall i GND; mae'r Pin yn darllen LOW tra bo'r swits ar gau (yma, am hanner pob tro). Cyfrifwch yr ymylon sy'n disgyn, orau ag ymyriad (interrupt), dros ychydig eiliadau: km/h = cauadau yr eiliad × 2.4.

Gosodwch **Cyflymder y gwynt** yn ystod Rhediad. Mae'n eistedd gyda'r ceiliog gwynt a'r mesurydd glaw mewn gorsaf dywydd.
