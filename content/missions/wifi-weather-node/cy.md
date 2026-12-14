<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Nod tywydd Wi-Fi

## summary

Anfona ddarlleniadau tymheredd dros Wi-Fi esgus o'r bwrdd arddull NodeMCU, a gwylia nhw'n cyrraedd yn y Monitor rhwydwaith.

## complete

Mae dy nod tywydd ar-lein. Mae ei ddarlleniadau'n teithio dros Wi-Fi i weinydd, fel synhwyrydd mewn cartref clyfar. Adawodd dim byd dy borwr: rhwydwaith esgus yw e.

## step:add-sensor

Mae Wi-Fi wedi'i adeiladu i mewn i'r **bwrdd arddull NodeMCU**. Mae ei Raglen yn ymuno â rhwydwaith esgus, yna'n anfon y tymheredd i weinydd bob dwy eiliad. Dewisa'r bwrdd i'w darllen.

Ychwanega **DHT22**. Cysyllta ei **VCC** â **3V3**, ei **DATA** â **D2** a'i **GND** â **GND**.

## step:run-it

Gwasga **Rhedeg** ac agora'r **Monitor rhwydwaith**. Mae'r bwrdd yn ymuno â'r rhwydwaith, yna mae pob darlleniad yn ymddangos fel **POST** i **/weather**, gyda'r tymheredd ynddo.

## tip:run-it

Gwasga **Rhedeg**, yna agora'r **Monitor rhwydwaith** i weld beth mae'r bwrdd yn ei anfon.

## step:warm-it

Nawr cynhesa'r ystafell. Dewisa'r **DHT22** a gosod y **Tymheredd** i **30**. Mae'r POST nesaf yn cario **t=30.0**.

## tip:warm-it

Dewisa'r DHT22 a gosod y **Tymheredd** i **30** tra mae'n rhedeg.

## hint:sensor-not-wired

Mae angen tair Gwifren ar y DHT22: **VCC** â **3V3**, **DATA** â **D2** a **GND** â **GND**. Gad ei drydydd pin yn wag.

## hint:nothing-sent

Does dim byd wedi cyrraedd y gweinydd eto. Gad iddo redeg: mae ymuno â'r rhwydwaith yn cymryd eiliad. Agora'r **Monitor Serial** i weld beth mae'r bwrdd yn ei ddweud.

## hint:not-warmer

Gosoda **Tymheredd** y DHT22 i **30** yn union, yna aros am y POST nesaf.

## deeper:post

Mae POST yn anfon data i weinydd. Yma, y corff yw `t=` a'r tymheredd, ac mae'r gweinydd yn ateb gyda chod: mae 200 yn golygu iddo gael ei gadw. Byddai nod tywydd go iawn yn anfon i weinydd ar y rhyngrwyd. Mae Sparkbench yn cadw'r cyfan y tu mewn i dy borwr.
