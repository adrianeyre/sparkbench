## title

Postio darlleniad bwlyn o ESP32-S3

## summary

Gall bwrdd arddull ESP32-S3 ymuno â Wi-Fi. Cysylltwch fwlyn â phin IO4 a gadewch i'r bwrdd bostio ei ddarlleniad i weinydd ffug.

## complete

Ymunodd eich bwrdd â'r Wi-Fi ffug a phostio darlleniad y bwlyn. Rhannwr foltedd yw'r bwlyn: mae ei goes ganol yn rhoi foltedd rhwng 0 V a 3.3 V ac mae ADC y bwrdd yn ei droi'n rhif. Pan fydd POST yn llwyddo, mae'r LED RGB ar y bwrdd yn troi'n wyrdd. Does dim byd yn gadael eich porwr.

## step:add-knob

Mae **bwrdd arddull ESP32-S3** gyda'i raglen wedi'i llwytho ar y Fainc. Ychwanegwch **botensiomedr** (bwlyn). Mae un goes allanol yn mynd at bin **3V3** y bwrdd a'r llall at **GND**. Mae'r goes ganol yn mynd at **IO4**. Pwyswch **Awgrym** i weld ble mae.

## step:run

Pwyswch **Rhedeg** ac agorwch y **Monitor rhwydwaith**. Arhoswch ychydig eiliadau. Mae pob POST yn cario darlleniad y bwlyn.

## tip:run

Pwyswch **Rhedeg**, yna agorwch y **Monitor rhwydwaith** ac arhoswch ychydig eiliadau.

## hint:needs-knob

Llusgwch **botensiomedr** o'r drôr **Rhannau**.

## hint:knob-not-on-io4

Dylai coes ganol y bwlyn rannu colofn â phin **IO4** y bwrdd.

## hint:knob-not-on-3v3

Dylai un goes allanol o'r bwlyn rannu colofn â phin **3V3** y bwrdd.

## hint:knob-not-on-gnd

Dylai'r goes allanol arall rannu colofn â phin **GND** y bwrdd.

## hint:no-post

Pwyswch **Rhedeg** ac arhoswch ychydig eiliadau. Mae angen i'r bwrdd ymuno â'r Wi-Fi yn gyntaf.

## deeper:adc-reading

Mae gan yr ESP32-S3 ADC 12 did, felly mae'n darllen o 0 i 4095. Gyda'r bwlyn yn y canol mae IO4 tua 1.65 V, felly mae'r darlleniad tua hanner 4095. Trowch y bwlyn a bydd y POST nesaf yn dangos rhif newydd.
