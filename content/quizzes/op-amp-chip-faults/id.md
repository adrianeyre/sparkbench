## title

Kerusakan chip op-amp

## summary

Setiap op-amp seharusnya menyalakan LED. Temukan satu kesalahan pada setiap rangkaian.

## question:tl072-unpowered

LED tetap gelap. Kabel mana yang berada di tempat yang salah?

## hint:tl072-unpowered

Pin 8 chip adalah suplainya. Ikuti kabelnya.

## explain:tl072-unpowered

Kabel ke pin 8 bergeser satu kolom, jadi TL072 tidak punya daya dan keluarannya tetap 0 V.

## question:ne5532-led-backwards

Keluaran NE5532 tinggi, tetapi LED tetap gelap. Apa yang salah?

## hint:ne5532-led-backwards

Periksa ke arah mana LED menghadap.

## explain:ne5532-led-backwards

LED terbalik, jadi ia menghalangi arus dari keluaran.

## question:mcp6002-ground

LED tetap gelap. Kabel mana yang menuju rel yang salah?

## hint:mcp6002-ground

Pin 4 chip harus menuju −.

## explain:mcp6002-ground

Kabel dari pin 4 menuju rel +. Kedua pin suplai ada di +, jadi MCP6002 tidak punya daya.

## question:lm2904-reference

LM2904 tidak pernah menyalakan LED. Komponen mana yang pengaturannya salah?

## hint:lm2904-reference

Masukan − harus tetap di bawah masukan +, yang berada di sekitar 4,1 V.

## explain:lm2904-reference

Knopnya diputar penuh, jadi masukan − berada di dekat 4,75 V. Itu di atas masukan + pada 4,1 V, jadi keluaran tetap rendah.

## question:tl071-follower-loose

LED pengikut TL071 tetap gelap. Komponen mana yang berada di tempat yang salah?

## hint:tl071-follower-loose

Periksa bahwa kedua kaki resistor LED masing-masing sebaris dengan sesuatu.

## explain:tl071-follower-loose

Satu kaki resistor LED berada di baris sendiri, jadi keluaran tidak bisa mencapai LED.
