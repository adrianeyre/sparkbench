<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd CO₂ bach iawn yw'r **SCD40** sy'n mesur carbon deuocsid go iawn â sain: mae pwls golau yn cynhesu'r CO₂ yn ei siambr ac mae meicroffon bach iawn yn ei glywed (synhwyro ffotoacwstig). Mae hefyd yn mesur tymheredd a lleithder, ac yn darllen 400 i 2000 ppm.

Mae'n eistedd ar fwrdd bach â VIN, GND, SCL ac SDA ac yn siarad I2C yn y cyfeiriad 0x62, â beit swm gwirio ar ôl pob gair. Dechreuwch fesur cyfnodol ac mae'n rhoi darlleniad newydd bob 5 eiliad; gofynnwch a yw data'n barod cyn ei ddarllen.

Mae'n addas ar gyfer monitorau CO₂ bach ar gyfer ystafelloedd gwely ac ystafelloedd dosbarth.
