<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Robot Pi-a-Mega: ymennydd a chyhyr

## summary

Gad i gyfrifiadur tebyg i Pi benderfynu ac i fwrdd arddull Mega weithredu: mae gorchmynion serial o'r Pi yn gwneud i ddau fodur droi.

## complete

Mae'r ymennydd yn meddwl a'r cyhyr yn symud. Mae llawer o robotiaid yn rhannu'r gwaith fel hyn: mae cyfrifiadur yn penderfynu, a bwrdd microreolydd yn gyrru'r moduron.

## step:add-driver

Mae dau fwrdd yn aros ar y Fainc. Y **cyfrifiadur tebyg i Pi** yw'r ymennydd: mae ei Raglen Python yn anfon y llythyren F (ymlaen), yna S (stop). Y **bwrdd arddull Mega** yw'r cyhyr: mae ei Raglen yn troi pob llythyren yn symudiadau modur. Dewisa bob un i'w darllen.

Mae angen mwy o gerrynt ar foduron nag y gall pin bwrdd ei roi, felly ychwanega **yrrwr modur arddull L298N** a **batri** ar gyfer y moduron. Cysyllta **+** y batri â **12V** y gyrrwr, ei **−** â **GND** y gyrrwr, a chysyllta'r **GND** hwnnw â **GND** y Mega.

## step:control-wires

Nawr y Gwifrau rheoli. Cysyllta **D8** y Mega ag **IN1** y gyrrwr, **D9** ag **IN2**, **D10** ag **IN3** a **D11** ag **IN4**.

## step:add-motors

Ychwanega ddau **fodur DC**, un ar gyfer pob olwyn. Cysyllta'r modur chwith ag **OUT1** ac **OUT2** y gyrrwr, a'r modur de ag **OUT3** ac **OUT4**.

## step:usb-link

Yn olaf, cysyllta'r ymennydd â'r cyhyr. Mae Gwifren o bin **USB** y Pi i bin **USB** y Mega yn gyswllt USB: mae'n cario'r gorchmynion, ac mae'n pweru'r Mega hefyd. Yma mae'r ddwy Wifren yn cwrdd mewn un golofn o'r bwrdd bara.

## step:run-it

Gwasga **Rhedeg**. Mae'r Pi yn cychwyn, yna'n anfon F: mae'r ddau fodur yn troi. Ddwy eiliad wedyn mae'n anfon S, ac maen nhw'n stopio. Agora **Monitor Serial** y Mega i weld pob gorchymyn yn cyrraedd.

## tip:run-it

Gwasga **Rhedeg**, aros i'r Pi gychwyn, a gwylia'r moduron.

## hint:driver-not-powered

Cysyllta **+** y batri â **12V** y gyrrwr, a **−** y batri â **GND** y gyrrwr.

## hint:no-common-ground

Cysyllta **GND** y gyrrwr â phin **GND** ar y bwrdd arddull Mega, fel bod y ddau'n cytuno ar 0 V.

## hint:control-not-wired

Cysyllta **D8**, **D9**, **D10** a **D11** y Mega ag **IN1**, **IN2**, **IN3** ac **IN4** y gyrrwr, yn y drefn honno.

## hint:motors-not-wired

Mae pob modur yn cysylltu â dau allbwn: yr un chwith ag **OUT1** ac **OUT2**, yr un de ag **OUT3** ac **OUT4**. Mae **+** y modur yn mynd i'r cyntaf o bob pâr.

## hint:boards-not-linked

Cysyllta bin **USB** y Pi a phin **USB** y Mega, drwy'r un golofn ar y bwrdd bara neu gydag un Wifren.

## hint:no-commands

Does dim gorchymyn wedi cyrraedd y Mega eto. Gad iddo redeg: mae'r Pi yn cymryd eiliad i gychwyn. Gwiria fod y cyswllt USB yn cysylltu'r ddau bin **USB**.

## hint:motors-still

Cyrhaeddodd y gorchymyn, ond wnaeth y moduron ddim troi. Gwiria fod y batri'n cyrraedd y gyrrwr, a bod y Gwifrau rheoli'n mynd i IN1 i IN4.

## deeper:why-two

Mae cyfrifiadur fel y Pi yn dda am benderfynu: mae'n gallu rhedeg Rhaglenni mawr, gweld gyda chamera neu siarad â'r rhyngrwyd. Ond gall stopio am eiliad i wneud swyddi eraill. Mae bwrdd microreolydd yn gwneud un swydd fach, bob amser ar amser. Felly mae'r Pi yn penderfynu, ac mae'r Mega yn cadw'r moduron i symud.

## deeper:h-bridge

Mae pob hanner o'r gyrrwr yn bont H: pedwar switsh o gwmpas modur. Mae IN1 yn uchel ac IN2 yn isel yn ei droi un ffordd. Cyfnewida nhw ac mae'n troi'r ffordd arall. Y ddau'n isel, ac mae'n stopio.
