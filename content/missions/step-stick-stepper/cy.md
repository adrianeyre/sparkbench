## title

Stepio NEMA 17

## summary

Mae gyrrwr step-stick yn troi dau signal syml, STEP a DIR, yn y ceryntau coil sydd eu hangen ar stepiwr NEMA 17.

## complete

Mae dy NEMA 17 yn troi dau dro un ffordd, yna dau dro yn ôl, gan gyflymu a arafu. Mae pob pwls ar STEP yn un cam. Mae DIR yn dweud pa ffordd. Gelwir gyrwyr A4988 a DRV8825 yn step-sticks, ac maen nhw'n gwneud yr un gwaith. Does byth angen i'r bwrdd newid cerrynt mawr y coil ei hun.

## step:add-driver

Ychwanega **gyrrwr step-stick**. Mae **A4988** yn ddechrau da; byddai **DRV8825** yn gweithio hefyd. Mae ei Binnau STEP a DIR yn mynd i binnau 3 a 4 y bwrdd. Mae ei Bin VMOT wrth y wifren goch a'i Bin GND wrth y wifren ddu. Ar A4988, cysyllta RST a SLP, a rho VDD wrth 5 V y bwrdd.

## step:add-motor

Ychwanega **stepiwr NEMA 17**. Mae ei bedair gwifren yn mynd i Binnau coil y gyrrwr: 1A ac 1B ar gyfer y coil cyntaf, 2A a 2B ar gyfer yr ail. Gwasga **Rhedeg**: mae'r modur yn troi dau dro, yna dau dro yn ôl.

## hint:needs-driver

Llusga **gyrrwr step-stick**, fel A4988, o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:step-not-on-pin

Rhaid i STEP y gyrrwr rannu colofn â phin 3 y bwrdd.

## hint:dir-not-on-pin

Rhaid i DIR y gyrrwr rannu colofn â phin 4 y bwrdd.

## hint:vmot-not-to-plus

Rhaid i VMOT y gyrrwr rannu colofn â'r wifren goch.

## hint:gnd-not-to-minus

Rhaid i GND y gyrrwr rannu colofn â'r wifren ddu.

## hint:needs-motor

Llusga **stepiwr NEMA 17** o'r drôr **Rhannau**.

## hint:motor-current

Dydy'r modur ddim yn cael y cerrynt iawn eto.

## hint:motor-still

Does dim cerrynt yn cyrraedd coiliau'r modur. Gwna'n siŵr fod ei wifrau'n cwrdd ag 1A, 1B, 2A a 2B, a bod gan y gyrrwr bŵer.

## hint:program-silent

Dydy'r Rhaglen ddim wedi gorffen ei symudiadau. Os yw'r modur yn llonydd, efallai nad oes gan y gyrrwr bŵer ar VDD, neu efallai nad yw RST a SLP wedi'u cysylltu.

## deeper:microsteps

Mae NEMA 17 yn cymryd 200 cam llawn ar gyfer un tro. Gall y gyrrwr hefyd hollti pob cam yn haneri, chwarteri a rhai llai. Mae'r Pinnau MS yn dewis hyn. Mae camau llai yn gwneud y modur yn llyfnach ac yn dawelach.

## deeper:current-limit

Mae step-stick yn dal cerrynt y coil ar y **terfyn cerrynt** rwyt ti'n ei osod, fel nad yw'r coiliau'n llosgi. Mae cyflenwad 12 V y modur ei hun yn llawer mwy nag sydd ei angen ar ei goiliau. Mae'r gyrrwr yn ei dorri'n bylsiau sy'n rhoi'r cerrynt cywir.
