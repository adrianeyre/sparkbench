<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl MAX485** yn troi porth cyfresol bwrdd yn **RS-485**: un pâr o wifrau wedi'u troelli, A a B, sy'n gallu cario beitiau gannoedd o fetrau i lawer o fyrddau. Mae'n hanner dwplecs, felly dim ond un modiwl gaiff siarad ar y tro. Codwch **DE** (galluogi'r gyrrwr) i siarad a thynnwch **RE** yn isel i wrando; mae'r rhan fwyaf o bobl yn cysylltu DE ac RE ag un Pin ar y bwrdd, HIGH wrth anfon a LOW weddill yr amser. Arhoswch i'r beitiau fynd allan (`Serial.flush()`) cyn gollwng DE, neu mae diwedd y neges yn cael ei golli.

Mae **DI** yn cymryd TX y bwrdd ac mae **RO** yn rhoi'r hyn y mae'n ei glywed i RX y bwrdd. Cysylltwch **A** pob modiwl ag A a **B** â B: os ydyn nhw wedi'u cyfnewid, does dim byd yn mynd drwodd. Mae bws hir angen **terfynydd 120 Ω** ar draws A a B ym mhob pen. Mae gan y modiwl un wedi'i osod; diffoddwch **Terfynydd 120 Ω wedi'i osod** ar unrhyw fodiwl yng nghanol bws.

Mae'n rhedeg ar **5 V**; mae ei DI yn darllen TX bwrdd 3.3 V yn iawn. Mae'n addas ar gyfer cysylltiadau cyfresol hir rhwng byrddau, synwyryddion Modbus a pheiriannau mewn ffatrïoedd a thai gwydr.
