## title

Servos ar fwrdd gyrrwr

## summary

Mae PCA9685 yn gwneud y curiadau ar gyfer hyd at 16 servo o ddwy wifren I2C yn unig. Ychwanega un, yna servo parhaus.

## complete

Dim ond dros ddwy wifren y mae'r bwrdd yn siarad â'r PCA9685. Yna mae'r PCA9685 yn gwneud curiadau'r servo ei hun. Mae servo arferol yn mynd i'r ongl y mae ei guriad yn ei ddweud. Mae servo parhaus yn defnyddio'r un curiad fel cyflymder: mae 1.5 ms yn ei stopio, mae hirach yn mynd un ffordd, mae byrrach yn mynd y ffordd arall.

## step:add-driver

Ychwanega **yrrwr PCA9685**. Mae ei binnau SDA a SCL yn mynd i binnau A4 ac A5 y bwrdd. Mae ei VCC yn mynd i 5V y bwrdd a'i GND wrth y wifren ddu. Mae ei bin V+ yn mynd wrth y wifren goch: mae'r servos yn cymryd eu pŵer o V+. Mae ei bin PWM0 yn mynd i goes signal y servo.

## step:add-wheel

Ychwanega **servo parhaus**. Mae ei goes signal yn mynd i bin **PWM1** y gyrrwr. Mae ei goes goch yn mynd wrth y wifren goch a'i goes dywyll wrth y wifren ddu. Gwasga **Rhedeg**: mae'r servo yn siglo, ac mae'r olwyn yn troi, yna'n stopio.

## hint:needs-driver

Llusga **yrrwr PCA9685** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:sda-not-on-pin

Mae'n rhaid i SDA y gyrrwr rannu colofn â phin A4 y bwrdd.

## hint:scl-not-on-pin

Mae'n rhaid i SCL y gyrrwr rannu colofn â phin A5 y bwrdd.

## hint:vplus-not-to-plus

Mae'n rhaid i V+ y gyrrwr rannu colofn â'r wifren goch.

## hint:pwm0-not-on-servo

Mae'n rhaid i PWM0 y gyrrwr rannu colofn â choes signal y servo.

## hint:needs-wheel

Llusga **servo parhaus** o'r drôr **Rhannau**.

## hint:signal-not-on-pwm1

Mae'n rhaid i goes signal yr olwyn rannu colofn â PWM1 y gyrrwr.

## hint:wheel-not-to-plus

Mae'n rhaid i goes bŵer yr olwyn rannu colofn â'r wifren goch.

## hint:wheel-current

Nid yw'r servo parhaus yn tynnu'r cerrynt cywir eto.

## hint:wheel-still

Nid yw'r olwyn yn troi. Gwna'n siŵr fod ei thair coes yn iawn: signal i PWM1, pŵer i goch, daear i ddu.

## deeper:two-wires

Ffordd i sglodion siarad dros ddwy wifren yw I2C, SDA ar gyfer data a SCL ar gyfer y cloc. Mae'r PCA9685 yn gwrando ar gyfeiriad, 0x40 yma. Mae'r bwrdd yn dweud wrtho pa led curiad i'w wneud ar bob un o'i 16 sianel. Mae hyn yn rhyddhau pinnau'r bwrdd ei hun.

## deeper:continuous-servo

Y tu mewn i servo parhaus mae'r adborth i'w safle wedi'i dorri. Ni all ddod o hyd i ongl. Felly mae'r curiad yn gosod cyflymder: mae 1.5 ms yn stop, mae 2 ms yn gyflymder llawn un ffordd ac mae 1 ms yn gyflymder llawn y ffordd arall.
