## title

Flip-flop diset dan dihapus

## summary

Pin PRE dan CLR sebuah flip-flop memaksa keluarannya tanpa clock sama sekali. Prediksikan hasilnya.

## question:d-hct74-preset

Pada 74HCT74, masukan PRE (pin 4) ditahan rendah. Ini memaksa Q (pin 5) menjadi tinggi. Berapa tegangan pada Q, dengan beban 10 kΩ?

## explain:d-hct74-preset

PRE adalah masukan aktif-rendah: menariknya rendah membuat Q tinggi, apa pun clock dan D-nya. Q berada di sekitar 5 V.

## question:d-ls74-clear

Pada 74LS74, masukan CLR (pin 1) ditahan rendah. Ini memaksa Q menjadi rendah, jadi Q̄ (pin 6) menjadi tinggi. Berapa arus yang mengalir di beban 1 kΩ pada Q̄?

## explain:d-ls74-clear

CLR aktif-rendah: menariknya rendah menghapus Q, jadi Q̄ tinggi. Keluaran 74LS bertindak seperti 100 Ω seri dengan 5 V: 5 V ÷ 1100 Ω sekitar 4,5 mA.

## question:jk-hct112-clear

Pada 74HCT112, masukan CLR (pin 15) ditahan rendah. Ini memaksa Q menjadi rendah, jadi Q̄ (pin 6) menjadi tinggi. Berapa tegangan pada Q̄, dengan beban 10 kΩ?

## explain:jk-hct112-clear

CLR aktif-rendah. Ia menghapus Q, jadi Q̄ tinggi: sekitar 5 V.

## question:jk-ls112-preset

Pada 74LS112, masukan PRE (pin 4) ditahan rendah. Ini memaksa Q (pin 5) menjadi tinggi. Berapa arus yang mengalir di beban 1 kΩ pada Q?

## explain:jk-ls112-preset

PRE aktif-rendah: ia membuat Q tinggi. Keluaran 74LS bertindak seperti 100 Ω seri dengan 5 V, jadi arusnya sekitar 5 V ÷ 1100 Ω, 4,5 mA.
