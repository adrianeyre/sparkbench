## title

Ffrâm ar yr OLED mawr

## summary

Mae'r OLED 1.3 modfedd yn edrych fel y rhai bach, ond mae ganddo sglodyn gwahanol y tu mewn. Gwifra fe a thynnu ffrâm, cylch a label.

## complete

Mae'r llun yn y canol. Mae gan y sgrin sglodyn SH1106, felly mae'r Rhaglen yn defnyddio llyfrgell SH1106. Byddai'r hen lyfrgell yn tynnu'r un llun ychydig i un ochr.

## step:add-oled

Mae gan y bwrdd Raglen **C** sy'n tynnu ffrâm a chylch. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **Sgrin OLED 1.3" (SH1106)**. Gwifra **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## step:run-it

Gwasga **Rhedeg**. Mae'r ffrâm yn ffitio'r sgrin, gyda'r cylch a'r gair **SH1106** yn y canol.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r OLED.

## hint:needs-oled

Llusga **Sgrin OLED 1.3" (SH1106)** o'r drôr **Rhannau**.

## hint:oled-not-wired

Mae angen pedair gwifren ar yr OLED: **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## hint:oled-blank

Dydy'r sgrin ddim yn dangos label eto. Gwna'n siŵr nad yw **SDA** a **SCL** wedi'u cyfnewid, yna gwasga **Rhedeg**.

## deeper:chips

Mae gan y sglodyn SSD1306 128 colofn o gof. Mae gan yr SH1106 132, ac mae'r sgrin yn dangos y 128 yn y canol. Mae Rhaglen ar gyfer y sglodyn anghywir yn dechrau ddwy golofn yn rhy gynnar, felly mae'r llun yn symud. Dyna pam mae'r Rhaglen yn enwi ei sglodyn.
