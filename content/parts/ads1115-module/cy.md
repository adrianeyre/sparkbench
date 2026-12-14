<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **ADS1115** yn drawsnewidydd analog-i-ddigidol â chanlyniadau 16-did. Mae'n mesur unrhyw un o'i bedwar mewnbwn, **A0** i **A3**, yn erbyn daear, neu un mewnbwn yn erbyn un arall, ac yn anfon y canlyniad i fwrdd dros I2C.

Mae gosodiad ennill yn dewis y raddfa lawn, o ±6.144 V i lawr i ±0.256 V, felly gellir mesur folteddau bach yn fanwl. Ni all mewnbwn byth fynd uwchlaw'r cyflenwad nac islaw'r ddaear, beth bynnag fo'r ennill. Mae'n trawsnewid o 8 i 860 gwaith yr eiliad: po arafaf yr â, lleiaf o sŵn sydd.

Mae **ADDR** yn gosod ei gyfeiriad: agored neu i GND am 0x48, i VDD am 0x49, i SDA am 0x4A ac i SCL am 0x4B. Gall **ALRT** roi arwydd pan fydd darlleniad yn barod neu'n mynd dros derfyn. Mae gan y modiwl ei wrthyddion tynnu i fyny ei hun ar SDA ac SCL. Mae'n rhedeg o 2 V i 5.5 V.

Defnyddir ef i gael darlleniadau manwl o synwyryddion, batris a phontydd, ac i roi mewnbynnau analog i fyrddau nad oes ganddynt rai.
