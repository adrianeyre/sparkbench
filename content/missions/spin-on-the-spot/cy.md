<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Troelli yn yr unfan

## summary

Tro un olwyn ymlaen a'r llall am yn ôl, ac mae'r robot yn troelli lle mae'n sefyll.

## complete

Troellodd dy robot yn yr unfan. Trodd ei olwynion ar yr un cyflymder ond i gyfeiriadau gwahanol, felly arhosodd ei ganol yn llonydd. Dyma sut mae robot gyda dwy olwyn yrru yn troi heb symud i ffwrdd.

## step:join-enables

Dim ond pan fydd ei binnau **enable** yn HIGH mae'r gyrrwr modur yn gweithio. Mae'r bwrdd yn gosod ei binnau 5 a 6 yn HIGH. Ychwanega ddwy Wifren: un o bin 5 y bwrdd i bin 1 y gyrrwr, ac un o bin 6 i bin 9 y gyrrwr.

## step:spin

Agora'r **Arena** a gwasga **Rhedeg**. Mae'r olwyn chwith yn troi am yn ôl a'r olwyn dde ymlaen. Gwylia'r robot yn troelli o leiaf unwaith, heb grwydro i ffwrdd.

## tip:spin

Dewisa **Arena** uwchben y Fainc, yna gwasga **Rhedeg**. Os wyt ti'n dechrau rhedeg ar y Fainc, mae'r robot yn aros wedi'i godi, felly all e ddim gyrru. Os yw hynny'n digwydd, gwasga **Ailosod** a rhedeg eto yn yr Arena.

## hint:left-enable-missing

Cysyllta bin 5 y bwrdd â phin 1 y gyrrwr, lle mae'r Awgrym yn ei ddangos.

## hint:right-enable-missing

Cysyllta bin 6 y bwrdd â phin 9 y gyrrwr, lle mae'r Awgrym yn ei ddangos.

## hint:not-spinning

Dydy'r robot ddim wedi troelli unwaith eto. Gwiria fod y Rhedeg yn yr Arena, a bod y ddwy Wifren enable yn eu lle.

## hint:wandered-off

Symudodd y robot i ffwrdd yn lle troi lle mae'n sefyll. Rhaid i'r ddwy olwyn droi ar yr un cyflymder, i gyfeiriadau gwahanol.

## deeper:turn-radius

Pan fydd y ddwy olwyn yn mynd yr un ffordd ar gyflymderau gwahanol, mae'r robot yn gyrru rownd cromlin. Po fwyaf yw'r gwahaniaeth, y tynnaf yw'r gromlin. Pan fydd y cyflymderau'n hafal ac i gyfeiriadau gwahanol, mae'r gromlin yn crebachu i bwynt: canol yr echel. Dyna droelli yn yr unfan.
