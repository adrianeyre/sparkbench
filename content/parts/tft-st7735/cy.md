<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **sgrin TFT** yn dangos lliw llawn. Mae'r un hon yn 1.8 modfedd, â 128 wrth 160 picsel.

Mae'n siarad dros SPI. Mae CS yn ei dewis, mae A0 (a elwir hefyd yn DC) yn dweud gorchymyn neu ddata, ac mae RESET yn ei hailgychwyn. Mae'r pin LED yn goleuo'r golau cefn; hebddo mae'r sgrin yn aros yn dywyll.

Mae pob picsel yn lliw 16-did o'r enw RGB565: 5 did o goch, 6 o wyrdd a 5 o las. Mae rhai paneli'n cyfnewid coch a glas, a dyna pam mae'r llyfrgell yn gofyn pa liw tab sydd gan eich sgrin.

Fe'i defnyddir ar gyfer eiconau lliw, mesuryddion a lluniau bach.
