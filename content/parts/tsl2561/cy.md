<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd golau sy'n mesur mewn lux, yr uned ar gyfer pa mor llachar y mae golau'n edrych i bobl, yw'r **TSL2561**. Y tu mewn mae dau ffotodeuod: mae un yn gweld golau gweladwy ac isgoch, a'r llall dim ond isgoch. Mae tynnu un o'r llall yn gadael y golau y mae'r llygad yn ei weld, felly mae'n darllen yn gywir o dan olau haul, bylbiau a LEDau fel ei gilydd.

Mae gan y bwrdd bach chwe phin: VCC, GND, SCL, SDA, ADDR ac INT. Nid oes ganddo reolydd, felly mae angen **3.3 V** arno: mae 5 V yn ei niweidio. Mae ADDR yn dewis ei gyfeiriad I2C: wedi'i wifro i GND mae'n 0x29, wedi'i adael yn agored mae'n 0x39, ac wedi'i wifro i VCC mae'n 0x49, felly gall hyd at dri rannu un bws. Mae INT yn mynd yn isel pan fydd y golau'n gadael ffenestr y mae'r bwrdd yn ei gosod.

Mae'n addas ar gyfer mesuryddion golau, lampau sy'n troi ymlaen wrth iddi nosi a sgriniau sy'n pylu yn y tywyllwch.
