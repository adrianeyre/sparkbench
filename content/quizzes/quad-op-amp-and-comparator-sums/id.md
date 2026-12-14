## title

Hitungan op-amp quad dan komparator

## summary

TL074 mengikuti aturan LM324. LM2903 dan LM2901 menarik keluarannya rendah.

## question:tl074-follower

Satu op-amp di TL074 adalah pengikut. Masukannya berasal dari 10 kΩ di atas 20 kΩ pada 9 V. Berapa tegangan pada keluarannya (pin 1)?

## explain:tl074-follower

Masukannya dua pertiga dari 9 V: 6 V. Pengikut menyalinnya, jadi keluarannya 6 V.

## question:tl074-gain-load

Sebuah op-amp di TL074 punya penguatan 2 dan masukan 1,5 V. Berapa arus yang mengalir melalui beban 2,2 kΩ pada keluarannya?

## explain:tl074-gain-load

Keluarannya 2 × 1,5 V = 3 V. Beban mengalirkan 3 V ÷ 2200 Ω, sekitar 1,4 mA.

## question:lm2903-plus

Masukan + LM2903 berasal dari 10 kΩ di atas 4,7 kΩ, pada 9 V. Berapa tegangan pada masukan +-nya?

## explain:lm2903-plus

Resistor 4,7 kΩ mendapat 4,7 ÷ 14,7 dari 9 V, yaitu sekitar 2,9 V.

## question:lm2903-led

Masukan + LM2903 (2,9 V) berada di bawah masukan − (4,5 V), jadi keluarannya menarik rendah. LED kuning dan 1 kΩ tergantung dari +9 V ke keluaran. Berapa arus yang mengalir melalui LED?

## explain:lm2903-led

Keluaran rendah bertindak seperti sakelar ke −. Resistor mendapat sekitar 9 − 1,8 = 7,2 V, jadi 7,2 V ÷ 1000 Ω sekitar 7,2 mA.

## question:lm2901-led

LM2901 dirangkai dengan cara yang sama, dengan LED hijaunya pada 470 Ω. Keluarannya menarik rendah. Berapa arus yang mengalir melalui LED?

## explain:lm2901-led

Resistor mendapat sekitar 9 − 2 = 7 V, jadi 7 V ÷ 470 Ω sekitar 15 mA.

## question:lm2901-resistor

Dengan keluaran LM2901 rendah, berapa tegangan pada resistor 470 Ω milik LED?

## explain:lm2901-resistor

LED hijau mengambil sekitar 2 V dari 9 V, dan keluaran rendah mengambil hampir nol. Resistor mendapat sekitar 7 V.
