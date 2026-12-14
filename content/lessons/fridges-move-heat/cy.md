## title

Sut mae oergell yn symud gwres

## summary

Mae oergell yn pwmpio gwres allan o'r cwpwrdd. Mae ei thermostat yn cadw'r pwmp i redeg tra bo'r tu mewn yn rhy gynnes.

## overview

Dydy oergell ddim yn gwneud oerfel. Mae'n **symud gwres**. Mae pwmp, y **cywasgydd**, yn gwthio nwy arbennig o gwmpas dolen o bibellau.

Y tu mewn i'r oergell, mae'r nwy'n ehangu ac yn mynd yn oer, felly mae'n amsugno gwres. Y tu allan, yn y cefn, mae'r cywasgydd yn ei wasgu ac mae'n poethi, felly mae'n rhyddhau'r gwres. Dyna pam mae cefn oergell yn teimlo'n gynnes.

Yr un peiriant yw **system aerdymheru**: mae'n symud gwres o'ch ystafell i'r tu allan.

Mae thermostat oergell yn gweithio'r ffordd arall i thermostat gwresogydd. Mae'n cau pan fydd hi'n **rhy gynnes**, fel bod y cywasgydd yn rhedeg, ac yn agor pan fydd hi'n ddigon oer.

## components

- **Prif gyflenwad**: 230 V cerrynt eiledol.
- **Thermostat**: ei **Gweithred** yw **Cadw'n oer**, wedi'i osod ar 4 °C. Ei **Tymheredd** yw'r aer y tu mewn i'r oergell.
- **Lamp**: ynghyn tra byddai'r cywasgydd yn rhedeg.

## circuit

Pwyswch **Rhedeg**. Mae'r oergell yn dal ar dymheredd yr ystafell, felly mae'r thermostat ar gau ac mae'r lamp ynghyn: mae'r cywasgydd yn rhedeg.

Dewiswch y thermostat a llithro'i **Tymheredd** i lawr i 2 °C. Mae'r cysylltau'n agor ac mae'r lamp yn diffodd: mae'r cywasgydd yn stopio. Llithrwch e i fyny i 6 °C ac mae'n cychwyn eto.

## maths

Mae'r thermostat yn cychwyn y cywasgydd ar:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

ac yn ei stopio ar:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Pwmp gwres yw oergell. Mae symud gwres yn costio llai o egni na'i wneud: mae pwmp gwres da yn symud 3 neu 4 joule o wres am bob joule o drydan. Y ffordd arall, gall yr un peiriant gynhesu tŷ drwy dynnu gwres o'r aer oer neu'r ddaear y tu allan. Enw'r gymhareb honno yw'r COP, cyfernod perfformiad.
