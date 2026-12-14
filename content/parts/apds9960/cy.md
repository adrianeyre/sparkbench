<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Tri synhwyrydd mewn un pecyn bach yw'r **APDS-9960**. Mae'n dweud pa mor agos yw rhywbeth (rhif agosrwydd o 0, pell, i 255, agos iawn), yn darllen golau coch, gwyrdd, glas a chlir, ac yn gweld llaw yn ysgubo i fyny, i lawr, i'r chwith neu i'r dde. Mae'n siarad â bwrdd dros I2C yn y cyfeiriad 0x39.

Mae'n eistedd ar fwrdd bach porffor â phecyn hirgrwn tywyll sydd â dwy ffenestr: un ar gyfer LED isgoch ac un ar gyfer y synwyryddion. Mae ei bin INT yn mynd yn isel pan fydd rhywbeth yn digwydd, fel ystum neu law'n dod yn agos. Mae'n rhedeg ar 3.3 V yn unig: mae 5 V ar VCC yn ei niweidio.

Mae'n addas ar gyfer switshis heb gyffwrdd, lampau y byddwch yn chwifio atynt, a ffonau sy'n diffodd y sgrin pan fyddwch yn eu dal wrth eich clust.
