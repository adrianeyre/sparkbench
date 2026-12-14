<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Trawsnewidydd digidol-i-analog (DAC) 8-did yw'r **DAC0808**. Mae'n darllen rhif o 0 i 255 ar ei binnau A1 i A8, lle A1 yw'r did mwyaf arwyddocaol. Yna mae ei bin IOUT yn suddo cymaint â hynny o 256fedau o'r cerrynt cyfeirio. Y cerrynt cyfeirio yw'r hyn sy'n llifo i mewn i VREF(+) drwy wrthydd, fel 10 kΩ o 5 V ar gyfer 0.5 mA.

Sglodyn 16 pin ydyw. Mae VCC yn cymryd +5 V, ac mae angen cyflenwad negatif ar **VEE**, fel −9 V. Mae hynny'n gadael i IOUT weithio ar 0 V. Mae IOUT yn rhoi cerrynt, nid foltedd, felly fel arfer mae'n bwydo mewnbwn − mwyhadur gweithredol. Mae gwrthydd o allbwn y mwyhadur gweithredol yn ôl i'r mewnbwn hwnnw yn troi'r cerrynt yn foltedd: mae 0.5 mA drwy 5 kΩ yn 2.5 V.

Gall bwrdd ysgrifennu rhif i'w wyth pin a chael foltedd cyson allan. Newidiwch y rhif yn gyflym ac mae'n gwneud rampiau, trionglau a thonnau sin.
