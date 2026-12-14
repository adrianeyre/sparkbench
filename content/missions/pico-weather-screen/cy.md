<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Sgrin dywydd Pico yn Python

## summary

Adeilada sgrin dywydd fach: mae Rhaglen Python ar y bwrdd arddull Pico yn darllen DHT22 ac yn ei dangos ar sgrin OLED.

## complete

Mae dy sgrin dywydd yn gweithio. Synhwyrydd, sgrin ac ychydig linellau o Python: dyna sut mae thermostat yn y cartref yn dangos yr ystafell i ti.

## step:add-sensor

Mae Rhaglen **Python** wedi'i llwytho ar y **bwrdd arddull Pico**. Dewisa'r bwrdd i'w darllen. Bob dwy eiliad mae'n gofyn i **DHT22** am y tymheredd a'r lleithder (pa mor llaith yw'r aer), yna'n eu dangos ar sgrin.

Yn gyntaf, ychwanega'r **DHT22**. Cysyllta ei **VCC** â **3V3**, ei **DATA** â **GP15** a'i **GND** â **GND**.

## step:add-screen

Nawr ychwanega'r **sgrin OLED**. Mae'n siarad dros **I2C**: dwy Wifren, **SDA** ar gyfer data a **SCL** ar gyfer y cloc. Cysyllta **GND** â **GND**, **VCC** â **3V3**, **SCL** â **GP5** a **SDA** â **GP4**.

## step:run-it

Gwasga **Rhedeg**. Ar ôl eiliad mae'r sgrin yn dangos y tymheredd a'r lleithder. Dewisa'r DHT22 a newid y **Tymheredd**: mae'r sgrin yn dilyn ddwy eiliad wedyn.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r sgrin OLED.

## hint:sensor-not-wired

Mae gan y DHT22 dair Gwifren i'w cysylltu: **VCC** â **3V3**, **DATA** â **GP15** a **GND** â **GND**. Mae ei drydydd pin yn aros yn wag.

## hint:screen-not-wired

Mae angen pedair Gwifren ar y sgrin: **GND** â **GND**, **VCC** â **3V3**, **SCL** â **GP5** a **SDA** â **GP4**. Gwiria nad yw SDA a SCL wedi'u cyfnewid.

## hint:screen-blank

Dydy'r sgrin ddim yn dangos darlleniad eto. Gad iddi redeg am eiliad. Os yw hi'n aros yn wag, darllena'r gwall o dan y cod: mae'n enwi'r llinell a fethodd.

## deeper:one-wire

Mae'r DHT22 yn anfon ei ddarlleniad cyfan i lawr un Wifren DATA: 40 did, wedi'u gwneud o bylsiau byr a hir. Mae `sensor.measure()` yn gofyn am ddarlleniad ac yn datgodio'r pylsiau. Mae angen tua dwy eiliad ar y synhwyrydd rhwng darlleniadau, felly mae'r Rhaglen yn cysgu am ddwy eiliad.

## deeper:i2c

Mae I2C yn gadael i lawer o Gydrannau rannu'r un ddwy Wifren. Mae gan bob un gyfeiriad, ac mae'r sgrin yn ateb i 0x3C. Dydy'r Rhaglen byth yn ei enwi: mae `SSD1306_I2C` yn defnyddio 0x3C oni bai dy fod ti'n rhoi un arall iddo.
