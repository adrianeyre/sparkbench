## title

Ysgubo servo hobi

## summary

Mae servo hobi yn troi i ongl. Mae MG90S bach neu MG996R mawr yn gwneud yr un gwaith o un wifren signal.

## complete

Mae'r servo yn siglo i 0° ac yna i 180°. Mae'r bwrdd yn anfon pwls bob 20 ms, ac mae lled y pwls yn gosod yr ongl. Mae servo bach fel yr MG90S ac un cryf fel yr MG996R yn defnyddio'r un tair gwifren. Mae'r un mawr yn tynnu mwy o gerrynt.

## step:add-servo

Ychwanega **servo hobi**. Mae **micro servo MG90S** yn ddechrau da; bydd **servo MG996R** neu **servo** syml yn gwneud y tro hefyd. Mae ei goes signal yn mynd i pin 9 y bwrdd. Mae ei goes pŵer yn mynd wrth y wifren goch a'i goes ddaear wrth y wifren ddu.

## step:run-it

Gwasga **Rhedeg**. Mae'r servo yn siglo o un pen i'r llall, unwaith yr eiliad. Dewisa ef i weld y cerrynt mae'n ei gymryd.

## tip:run-it

Gwasga **Rhedeg**. Mae'r servo yn siglo i 0°, yn aros, yna'n siglo i 180°.

## hint:needs-servo

Llusga **servo hobi**, fel y micro servo MG90S, o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:signal-not-on-pin

Rhaid i goes signal y servo rannu colofn â pin 9 y bwrdd.

## hint:power-not-to-plus

Rhaid i goes pŵer y servo rannu colofn â'r wifren goch.

## hint:ground-not-to-minus

Rhaid i goes ddaear y servo rannu colofn â'r wifren ddu.

## hint:servo-current

Dydy'r servo ddim yn tynnu'r cerrynt iawn eto.

## hint:servo-still

Dydy'r servo ddim yn cael pŵer. Gwiria ei dair coes.

## hint:program-silent

Gwasga **Rhedeg** ac aros eiliad i'r Rhaglen gyrraedd y pen pellaf.

## deeper:pulse-width

Mae servo hobi yn gwrando am bwls bob 20 ms. Mae pwls o 0.6 ms yn golygu 0°, mae 1.5 ms yn golygu'r canol ac mae 2.4 ms yn golygu 180°. Y tu mewn, mae modur bach yn troi nes bod synhwyrydd yn dweud ei fod wedi cyrraedd yr ongl honno.

## deeper:big-and-small

Servo bach gyda gerau plastig neu fetel yw'r MG90S. Mae'r MG996R yn fwy ac yn gryfach. Gall servo mawr gymryd dros amper pan mae'n gwthio'n galed, felly rho ei gyflenwad ei hun iddo ac nid Pin 5 V y bwrdd.
