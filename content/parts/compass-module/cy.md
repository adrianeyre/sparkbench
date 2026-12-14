<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Magnetomedr tair echelin yw'r **cwmpawd hwn o arddull QMC5883L**. Mae'n mesur maes magnetig y Ddaear, ac o'r ddwy gydran fflat gall bwrdd gyfrifo i ba gyfeiriad y mae'r modiwl yn wynebu: ei gyfeiriad, o 0° (gogledd) o amgylch trwy 90° (dwyrain).

Mae'n eistedd ar fwrdd bach ag ewin pum pin: VCC, GND, SCL, SDA a DRDY. Mae'n ateb ar gyfeiriad I2C 0x0D, mae ganddo ei reolydd a'i wrthyddion tynnu i fyny ei hun felly mae'n rhedeg o 3.3 V neu 5 V, ac mae DRDY yn mynd yn uchel tra bod darlleniad ffres yn barod. Mae gan fyrddau hŷn yr HMC5883L, sy'n ateb ar 0x1E gyda map cofrestri gwahanol; mae gan y rhan fwyaf o fodiwlau a werthir heddiw y QMC5883L.

Daliwch ef yn fflat gyda saeth X yn pwyntio i'r cyfeiriad rydych am wybod ei gyfeiriad. Mae moduron, magnetau a dur gerllaw yn ei ddrysu. Mae'n addas ar gyfer cyfeiriadau robotiaid, cwmpawdau digidol a chanfod y gogledd.
