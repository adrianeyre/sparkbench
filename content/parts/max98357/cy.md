<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mwyhadur dosbarth D bach â mewnbwn I2S yw'r **MAX98357**. Mae bwrdd yn anfon sain ato fel rhifau, sampl wrth sampl, dros dair gwifren: y cloc did (**BCLK**), y cloc chwith-dde (**LRC**, a elwir hefyd yn ddewis gair) a'r data (**DIN**). Mae'r sglodyn yn troi'r rhifau yn ôl yn sain ac yn gyrru seinydd 4 i 8 Ω â hyd at 3 W, heb rannau eraill a heb wifrau analog i godi sŵn grwnian.

Mae'n eistedd ar fwrdd bach â phennawd saith pin (LRC, BCLK, DIN, GAIN, SD, GND a Vin) a therfynell sgriw dwy ffordd ar gyfer y seinydd. Mae'n rhedeg ar 2.5 i 5.5 V. Mae **SD** yn dewis beth mae'n ei chwarae yn ôl ei foltedd: wedi'i adael yn agored, cyfartaledd y sianeli chwith a de; wedi'i glymu i Vin, y chwith; drwy wrthydd, y dde; wedi'i glymu i GND, mae'n diffodd. Mae **GAIN** yn gosod pa mor uchel: agored yw 9 dB, i GND 12 dB, i Vin 6 dB, a thrwy 100 kΩ i GND neu Vin 15 dB neu 3 dB.

Mae'n addas ar gyfer prosiectau ESP32 sy'n siarad neu'n chwarae sain: larymau, effeithiau sain, lleferydd a radio rhyngrwyd. Rhaid peidio â chyfnewid BCLK ac LRC, ac mae DIN yn mynd i'r pin y mae'r bwrdd yn anfon arno.
