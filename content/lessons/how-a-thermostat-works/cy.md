## title

Sut mae thermostat yn gweithio

## summary

Mae thermostat yn diffodd gwresogydd pan fydd yn ddigon cynnes, ac yn ei droi ymlaen eto pan fydd yn oeri.

## overview

Mae gwresogydd ar ei ben ei hun yn mynd yn boethach ac yn boethach. Mae **thermostat** yn atal hynny. Switsh sy'n synhwyro tymheredd yw e.

Y tu mewn mae **stribed deufetel**: dau fetel wedi'u gludo at ei gilydd. Mae un metel yn ehangu mwy na'r llall wrth gynhesu, felly mae'r stribed yn plygu. Pan fydd yn plygu digon, mae'n tynnu'r cysylltau ar wahân ac mae'r gwresogydd yn diffodd. Wrth oeri, mae'n sythu ac mae'r cysylltau'n cau eto.

Felly mae'r gwresogydd yn clicio ymlaen ac i ffwrdd, ac mae'r tymheredd yn aros yn agos at y **tymheredd gosod**.

## components

- **Prif gyflenwad**: 230 V cerrynt eiledol, gyda byw brown a niwtral glas.
- **Thermostat**: wedi'i osod ar 60 °C. Mae'n eistedd ar yr elfen, felly mae'n synhwyro ei thymheredd.
- **Elfen wresogi**: 1000 W. Ar ei phen ei hun, byddai'n cyrraedd 100 °C.

## circuit

Pwyswch **Rhedeg** a dewis yr elfen wresogi. Gwyliwch y tymheredd yn codi.

Tua 60 °C mae'r thermostat yn clicio ar agor ac mae'r elfen yn oeri ychydig. Yna mae'n cau ac mae'r elfen yn cynhesu eto. Dewiswch y thermostat i weld ei gysylltau.

Newidiwch y **Tymheredd gosod** i 40 °C. Nawr mae'r elfen yn aros tua 40 °C.

## maths

Mae'r elfen yn cynhesu'n gyflym i ddechrau, yna'n arafach. Petai'n aros ymlaen, byddai'n cyrraedd {{ heater.maxTemperature : °C }}. Ar ôl amser t mae hi ar:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ yw ei **hamser cynhesu**, {{ heater.warmUpTime : s }}. Mae'r thermostat yn agor ar y tymheredd gosod a hanner y bwlch switsio, ac yn cau arno llai hanner:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Enw'r gwahaniaeth rhwng y ddau bwynt switsio yw'r **bwlch switsio**, neu hysteresis. Hebddo, byddai'r cysylltau'n crynu lawer gwaith yr eiliad yn union ar y tymheredd gosod ac yn treulio. Mae bwlch mwy yn rhoi llai o gliciau ond siglen fwy mewn tymheredd. Mae thermostatau ystafell yn defnyddio tua 0.5 °C; efallai 10 °C i ffwrn.
