<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **sgrin TFT** yn dangos lliw llawn. Mae'r un hon yn 1.3 modfedd ar draws, yn sgwâr, â 240 wrth 240 picsel ar banel IPS, felly mae'n edrych yn finiog o unrhyw ongl.

Mae'n siarad dros SPI ar SCL (y cloc) ac SDA (y data). Mae DC yn dweud gorchymyn neu ddata, ac mae RES yn ei hailgychwyn. Does gan y modiwl hwn **ddim pin CS**, felly mae bob amser yn gwrando: ni all rannu ei wifrau SPI â dyfais arall. Mae BLK yn diffodd y golau cefn pan gaiff ei dynnu'n isel; wedi'i adael yn agored mae'n aros ymlaen.

Mae pob picsel yn lliw RGB565 16-did. Mae angen y gorchymyn "invert" ar baneli IPS i ddangos lliwiau cywir, ac mae'r llyfrgell yn ei anfon i chi.

Fe'i defnyddir ar gyfer mesuryddion llachar, wynebau oriawr a lluniau.
