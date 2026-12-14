## title

Padiau cyffwrdd ar fysellbad

## summary

Mae MPR121 yn synhwyro bys ger unrhyw un o'r deuddeg pad heb unrhyw rannau symudol. Mae bwrdd yn rhestru'r padiau rwyt ti'n eu cyffwrdd.

## complete

Mae dy fysellbad cyffwrdd yn gweithio. Mae'r sglodyn MPR121 yn synhwyro'r newid bach ym mhob pad pan ddaw bys yn agos. Mae'r bwrdd yn gofyn iddo dros I2C pa badiau sy'n cael eu cyffwrdd, yn argraffu rhif pob pad ac yn goleuo'r LED tra bydd unrhyw pad yn cael ei gyffwrdd.

## step:add-led

Mae'r **bysellbad cyffwrdd (MPR121)** eisoes ar y Mainc, wedi'i gysylltu â'r bwrdd: VCC i **3V3**, SDA i **A4** ac SCL i **A5**. Ychwanega **LED** goch a gwrthydd 220 Ω i ddangos cyffyrddiad. Mae'r gwrthydd yn mynd o bin **D13** y bwrdd i goes hir y LED. Mae'r goes fer wrth y wifren ddu.

## step:touch-a-pad

Gwasga **Rhedeg**. Dewisa'r bysellbad a gwasga **Pad cyffwrdd 5**. Mae'r bwrdd yn argraffu bod y pad wedi'i gyffwrdd, ac mae'r LED yn goleuo.

## tip:touch-a-pad

Gwasga **Rhedeg**, yna dewisa'r bysellbad a gwasga **Pad cyffwrdd 5**.

## hint:needs-led

Llusga **LED** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:keypad-sda-not-on-a4

Mae'n rhaid i wifren SDA y bysellbad gyrraedd pin **A4** y bwrdd. Mae eisoes wedi'i gwifrio: paid â'i symud.

## hint:led-not-on-d13

Mae'n rhaid i'r gwrthydd a'r LED wneud cadwyn o bin **D13** y bwrdd i'r wifren ddu. Mae coes hir y LED yn wynebu'r gwrthydd.

## hint:no-touch

Dydy'r bwrdd ddim wedi gweld cyffyrddiad. Gwasga **Rhedeg**, yna gwasga **Pad cyffwrdd 5**.

## hint:led-lit

Dydy cerrynt y LED ddim yn iawn eto.

## hint:no-touch-seen

Mae'r LED yn dywyll. Gwasga **Rhedeg**, dewisa'r bysellbad a gwasga **Pad cyffwrdd 5**.

## deeper:capacitive-touch

Mae bys ger pad yn ychwanegu ychydig bach o gynhwysedd ato. Mae'r MPR121 yn gwefru ac yn gollwng pob pad lawer gwaith yr eiliad ac yn sylwi ar y newid. Does dim angen gwasgu dim, a gall y pad eistedd y tu ôl i haen denau o blastig.
