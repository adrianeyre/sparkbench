## title

Gerbang Schmitt dan buffer

## summary

Perkirakan keluaran gerbang Schmitt, buffer, dan sebuah pengubah level.

## question:not-ls04

Gerbang NOT 74LS04 pada 5 V punya masukan rendah dan menggerakkan beban 1 kΩ. Kira-kira berapa arus yang mengalir di beban?

## explain:not-ls04

Masukan rendah memberi keluaran tinggi. Keluaran 74LS bertindak seperti 100 Ω seri dengan 5 V, jadi arusnya 5 V ÷ 1100 Ω, sekitar 4,5 mA.

## question:schmitt-hct14

Inverter Schmitt 74HCT14 pada 5 V punya masukan rendah. Berapa tegangan pada keluarannya, dengan beban 10 kΩ?

## explain:schmitt-hct14

Inverter Schmitt tetap membalik masukannya. Masukan rendah memberi keluaran tinggi: sekitar 5 V.

## question:schmitt-ls14

Inverter Schmitt 74LS14 pada 5 V punya masukan rendah dan menggerakkan beban 1 kΩ. Kira-kira berapa arus yang mengalir di beban?

## explain:schmitt-ls14

Masukan rendah memberi keluaran tinggi. Dengan 100 Ω pada keluaran 74LS, arusnya sekitar 5 V ÷ 1100 Ω, atau 4,5 mA.

## question:schmitt-cd40106

Inverter Schmitt CD40106 pada 5 V punya masukan rendah. Berapa tegangan pada keluarannya, dengan beban 10 kΩ?

## explain:schmitt-cd40106

Masukan rendah memberi keluaran tinggi: sekitar 5 V.

## question:schmitt-nand-hc132

Gerbang NAND Schmitt 74HC132 pada 5 V punya kedua masukan rendah. Berapa tegangan pada keluarannya, dengan beban 10 kΩ?

## explain:schmitt-nand-hc132

NAND tinggi kecuali kedua masukan tinggi. Keduanya rendah, jadi keluarannya 5 V.

## question:schmitt-nand-cd4093

Gerbang NAND Schmitt CD4093 pada 5 V punya satu masukan tinggi dan satu rendah. Berapa tegangan pada keluarannya, dengan beban 10 kΩ?

## explain:schmitt-nand-cd4093

Satu masukan rendah, jadi keluaran NAND tinggi: sekitar 5 V.

## question:buffer-cd4050

Buffer CD4050 pada 5 V punya masukan yang ditahan tinggi oleh sebuah sakelar. Berapa tegangan pada keluarannya, dengan beban 10 kΩ?

## explain:buffer-cd4050

Buffer menyalin masukannya, tetapi dengan keluaran yang kuat. Masukan tinggi memberi keluaran tinggi: sekitar 5 V.

## question:buffer-hc4050

Buffer 74HC4050 pada 5 V punya masukan yang ditahan tinggi oleh sebuah sakelar, dan menggerakkan beban 1 kΩ. Kira-kira berapa arus yang mengalir di beban?

## explain:buffer-hc4050

Masukan tinggi memberi keluaran tinggi. Keluaran buffer ini bertindak seperti sekitar 200 Ω seri dengan 5 V, jadi beban membawa sekitar 5 V ÷ 1200 Ω, yaitu 4,2 mA.

## question:level-shifter-high-side

Pengubah level menghubungkan sisi 3,3 V dan sisi 5 V. Dengan tidak ada yang ditekan, berapa tegangan pada Pin HV1 sisi 5 V?

## explain:level-shifter-high-side

Setiap kanal punya pull-up di kedua sisi. Tanpa sinyal yang menariknya ke rendah, HV1 berada pada 5 V sisi tinggi.
