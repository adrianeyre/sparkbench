## title

Y tostiwr sy'n neidio

## summary

Mae torrwr yn diffodd y tostiwr unwaith, pan fydd y tost yn barod, ac yn aros i ffwrdd.

## overview

Dydy tostiwr ddim yn cadw'ch bara'n gynnes. Mae'n ei gynhesu unwaith, yn stopio ac yn ei daflu i fyny.

Felly **torrwr** yw ei switsh, nid thermostat cyffredin. Mae'n agor unwaith pan fydd yn ddigon poeth, ac yn aros ar agor. Dydy e ddim yn cau eto pan fydd y tostiwr yn oeri. Am y dafell nesaf, rydych chi'n gwthio'r lifer i lawr eto.

Mae tegellau'n gweithio yr un ffordd. Mae ager yn taro disg deufetel, sy'n neidio drosodd ac yn diffodd y tegell.

## components

- **Prif gyflenwad**: 230 V cerrynt eiledol.
- **Thermostat**: ei **Gweithred** yw **Torri allan unwaith**, ar 150 °C.
- **Elfen wresogi**: 1000 W. Ar ei phen ei hun, byddai'n cyrraedd 250 °C.

## circuit

Pwyswch **Rhedeg** a dewis yr elfen wresogi. Mae'n cynhesu'n gyflym.

Ar 150 °C mae'r torrwr yn agor. Mae'r elfen yn dechrau oeri, ac mae'r torrwr yn aros ar agor hyd yn oed pan fydd yn oer eto. Dewiswch y thermostat i weld ei gysylltau.

Pwyswch **Rhedeg** eto am y dafell nesaf.

## maths

Petai'n aros ymlaen, byddai'r elfen yn cyrraedd {{ heater.maxTemperature : °C }}. Mae'n torri allan ar {{ thermostat.setTemperature : °C }}. Yr amser mae hynny'n ei gymryd yw:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Gydag amser cynhesu τ o {{ heater.warmUpTime : s }}, mae hynny tua {{ heater.warmUpTime * 0.83 : s }}. Codwch y tymheredd gosod am dost tywyllach.

## deeper:real-toasters

Mae llawer o dostwyr go iawn yn defnyddio amserydd, nid thermostat. Mae cynhwysydd bach yn gwefru drwy wrthydd; pan fydd yn cyrraedd foltedd penodol, mae electromagnet yn rhyddhau'r lifer ac mae'r tost yn neidio. Mae'r bwlyn brownio'n newid y gwrthydd, ac felly'r amser. Roedd hen dostwyr yn defnyddio stribed deufetel gyda'i elfen fach ei hun.
