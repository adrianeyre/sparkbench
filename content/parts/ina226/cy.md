<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Monitor cerrynt a phŵer yw'r **INA226**. Mae cerrynt yn llifo o IN+ i IN− drwy wrthydd siynt 0.1 Ω ar y bwrdd, ac mae'r sglodyn yn mesur y foltedd bach iawn ar ei draws (2.5 µV y cyfrif). Mae hefyd yn mesur y foltedd ar VBUS, hyd at 36 V (1.25 mV y cyfrif), ac yn eu lluosi i roi'r pŵer.

Mae gan y bwrdd wyth pin: VCC, GND, SCL, SDA, ALE (rhybudd), VBS, IN+ ac IN−. Mae'n rhedeg o 2.7 V i 5.5 V ac yn ateb yn y cyfeiriad I2C 0x40 fel y daw; mae padiau sodro A0 ac A1 yn dewis eraill. Gwifrwch VBS i IN− i wylio cyflenwad y llwyth ei hun. Mae ALE yn mynd yn isel pan fydd darlleniad yn mynd heibio terfyn y mae'r bwrdd yn ei osod.

Mae'n addas ar gyfer monitorau batri, gwefrwyr solar a mesur faint o bŵer y mae prosiect yn ei dynnu.
