<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Osgoi rhwystrau

## summary

Cysyllta synhwyrydd ultrasonig y robot â'r bwrdd, fel bod ei Rhaglen yn gallu ei stopio cyn iddo daro wal.

## complete

Stopiodd dy robot cyn y wal heb ei chyffwrdd. Mae'r Rhaglen yn anfon ping o'r synhwyrydd tua hanner can gwaith yr eiliad. Pan fydd yr atsain yn dweud bod rhywbeth yn agosach nag 20 cm, mae'n stopio ac yn troi i ffwrdd.

## step:add-echo-resistor

Rhaid i Wifren **Echo** y synhwyrydd gyrraedd pin 11 y bwrdd drwy **wrthydd**. Mae'r gwrthydd yn cadw'r pin yn ddiogel os aiff rhywbeth o'i le. Ychwanega'r gwrthydd lle mae'r Awgrym yn ei ddangos.

## step:stop-in-time

Agora'r **Arena** a gwasga **Rhedeg**. Mae'r robot yn gyrru at y wal. Dylai stopio ar yr ardal nod, tua 20 cm o'r wal, a byth ei chyffwrdd. Yna mae'n troi i ffwrdd.

## tip:stop-in-time

Dewisa **Arena** uwchben y Fainc, yna gwasga **Rhedeg**. Os wyt ti'n dechrau rhedeg ar y Fainc, mae'r robot yn aros wedi'i godi, felly all e ddim gyrru. Os yw hynny'n digwydd, gwasga **Ailosod** a rhedeg eto yn yr Arena.

## hint:needs-resistor

Ychwanega wrthydd o'r drôr rhannau.

## hint:echo-not-joined

Rhaid i'r gwrthydd gysylltu Gwifren Echo y synhwyrydd â phin 11 y bwrdd. Rho fe lle mae'r Awgrym yn ei ddangos.

## hint:missed-stop-zone

Wnaeth y robot ddim stopio ar yr ardal nod. Gwiria fod y Rhedeg yn yr Arena.

## hint:hit-the-wall

Cyffyrddodd y robot â'r wal. Heb atsain, all y Rhaglen ddim dweud pa mor bell yw'r wal. Gwiria fod y gwrthydd yn cysylltu'r Wifren Echo â phin 11.

## deeper:speed-of-sound

Mae sain yn teithio tua 343 metr yr eiliad, neu 0.0343 cm y microeiliad. Mae'r ping yn mynd at y wal ac yn ôl, felly'r pellter yw amser yr atsain × 0.0343 ÷ 2. Mae hynny'r un peth ag amser yr atsain ÷ 58, fel mae'r Rhaglen yn ei gyfrifo.
