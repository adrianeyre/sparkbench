<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae **synhwyrydd UV** yn mesur golau uwchfioled, y rhan o olau'r haul sy'n achosi llosg haul. Bwrdd bach â'r sglodyn VEML6070 yw hwn, sy'n cyfrif y golau UV sy'n disgyn ar ei ffenestr fach ac yn rhoi'r cyfrif fel rhif. Mae cyfrif uwch yn golygu mynegai UV uwch.

Ei binnau yw VIN, GND, SCL, SDA ac ACK. Mae'n siarad dros I2C, gan ddefnyddio'r cyfeiriadau 0x38 a 0x39. Nid oes gan y bwrdd hwn wrthyddion tynnu i fyny, felly mae angen gwrthydd at y cyflenwad ar SDA ac SCL bob un (mae 4.7 kΩ yn arferol). Yr amser integreiddio, a osodir gan orchymyn o'r bwrdd, yw am ba hyd y mae'r sglodyn yn cyfrif ar gyfer pob darlleniad: mae amser hirach yn rhoi darlleniadau mwy, mwy sensitif, ond maen nhw'n dod yn arafach. Allbwn rhybudd yw ACK y gallwch ei adael heb ei gysylltu.

Fe'i defnyddir mewn gorsafoedd tywydd a mesuryddion UV gwisgadwy, i rybuddio pryd mae'n bryd chwilio am gysgod.
