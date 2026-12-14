<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Lidar bach yw'r **TF-Luna**: mae'n anfon pylsiau o olau isgoch anweledig ac yn amseru eu dychweliad i fesur pellter o **0.2 i 8 m**, 100 gwaith yr eiliad. Mae hefyd yn adrodd pa mor gryf oedd yr adlewyrchiad a'i dymheredd ei hun.

Mae gan ei gebl chwe ffordd 5V, RXD/SDA, TXD/SCL, GND, CONFIG a MUX. Mae'n rhedeg o 3.7 V i 5.2 V, ond mae ei linellau signal yn 3.3 V. Gyda CONFIG wedi'i adael yn agored mae'n anfon ffrâm 9 beit ar TXD ar 115200 baud (mae'n dechrau â 0x59 0x59). Gyda CONFIG wedi'i wifro i GND mae'n dod yn ddyfais I2C yn y cyfeiriad 0x10 yn lle hynny; nid oes ganddo dynnu i fyny ei hun, felly mae eu hangen ar y bws.

Mae'n addas ar gyfer synwyryddion parcio, dronau sy'n dal eu huchder a robotiaid sy'n mapio ystafell. Ar robot yn yr Arena mae'n mesur y pellter go iawn o'i flaen.
