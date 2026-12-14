<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Modiwl camera bach yw'r **OV7670**: synhwyrydd delwedd 640 × 480 y tu ôl i lens mewn daliwr ag edau. Mae bwrdd yn ei osod drwy ysgrifennu ei gofrestrau dros SCCB (I2C yn y cyfeiriad 0x21, ar SIOC ac SIOD), yn rhoi cloc iddo ar XCLK, ac yn darllen pob ffrâm un beit ar y tro o D0–D7, wedi'i amseru gan PCLK, HREF a VSYNC.

Mae gan ei bennawd 2 × 9 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET a PWDN. Mae angen tynnu i fyny 4.7 kΩ i 3.3 V ar SIOC ac SIOD, nad oes gan y modiwl. Mae'n rhedeg ar 3.3 V yn unig: mae 5 V yn ei niweidio. Mae RESET wedi'i dynnu'n uchel a PWDN yn isel ar y bwrdd.

Dewiswch y **Llun o flaen y camera** yn ystod Rhediad; mae Rhaglen sy'n darllen ffrâm yn gweld y llun hwnnw.
