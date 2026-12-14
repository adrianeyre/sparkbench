<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Sglodyn cof yw'r **23LC1024**: 1 Mbit o RAM statig, sef 131072 beit. Mae bwrdd yn storio beitiau ynddo ac yn eu darllen yn ôl dros SPI. Fel pob RAM mae'n anghofio popeth pan fydd y pŵer yn diffodd.

Sglodyn 8 pin ydyw sy'n rhedeg ar 2.5 V i 5.5 V. CS, SCK, SI ac SO yw ei binnau SPI. Rhaid clymu **HOLD** yn HIGH, neu mae'r sglodyn yn oedi ac yn anwybyddu'r cloc. I ysgrifennu, tynnwch CS yn LOW ac anfonwch 0x02, cyfeiriad tri beit, yna'r data. I ddarllen, anfonwch 0x03 a'r cyfeiriad, yna daliwch ati i glocio i gael y beitiau yn ôl. Yn ei fodd dilyniannol arferol mae'r cyfeiriad yn cyfrif i fyny ar ei ben ei hun, felly mae bloc hir o feitiau'n mynd mewn un neges.

Mae'n rhoi llawer mwy o gof i fwrdd bach nag sydd ganddo y tu mewn, ar gyfer samplau sain, byfferau sgrin neu log o ddarlleniadau.
