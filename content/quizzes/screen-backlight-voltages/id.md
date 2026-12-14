## title

Lampu latar dan resistornya

## summary

Pin lampu latar sebuah layar adalah beban dengan resistor sendiri di dalamnya. Pasang resistor di depannya dan hitung tegangan pada pin itu.

## question:nokia-backlight-pin

Nokia 5110 bekerja pada 3,3 V. Resistor 100 Ω dipasang dari 3,3 V ke pin lampu latarnya. Lampu latar punya 330 Ω di dalamnya. Berapa tegangan pada pin lampu latar?

## explain:nokia-backlight-pin

Kedua resistor membentuk pembagi: 100 Ω di atas 330 Ω. Pin mendapat 330 ÷ 430 dari 3,3 V, kira-kira 2,5 V.

## question:st7735-backlight-pin

TFT 1,8" ada pada 5 V. Resistor 300 Ω dipasang dari 5 V ke pin LED-nya. Lampu latar menarik arus seperti 150 Ω. Berapa tegangan pada pin LED?

## explain:st7735-backlight-pin

Itu pembagi: 300 Ω di atas 150 Ω. Pin mendapat 150 ÷ 450 dari 5 V, kira-kira 1,7 V. Lampu latarnya akan redup.

## question:ili9341-backlight-pin

TFT 2,4" ada pada 5 V. Resistor 100 Ω dipasang dari 5 V ke pin LED-nya. Lampu latar besar menarik arus seperti 68 Ω. Berapa tegangan pada pin LED?

## explain:ili9341-backlight-pin

Itu pembagi: 100 Ω di atas 68 Ω. Pin mendapat 68 ÷ 168 dari 5 V, kira-kira 2,0 V. Layar besar mengambil arus lebih banyak daripada yang kecil, jadi resistor yang sama menjatuhkan lebih banyak tegangan.

## question:lcd1602-backlight-current

Lampu latar LCD 16×2 punya resistor 100 Ω di dalamnya, lalu LED putih yang menjatuhkan sekitar 3 V. Resistor 220 Ω dipasang dari 5 V ke pin A-nya, dan K ke 0 V. Kira-kira berapa arus yang mengalir?

## explain:lcd1602-backlight-current

Resistor-resistor itu berjumlah 320 Ω. LED mengambil sekitar 3 V, jadi tersisa 2 V pada keduanya. 2 ÷ 320 kira-kira 6 mA. Jawaban sebenarnya sedikit berbeda karena penurunan tegangan LED berubah seiring arus.

## question:lcd2004-supply-current

LCD 20×4 dengan backpack menarik arus seperti resistor 200 Ω. Resistor 100 Ω dipasang antara 5 V dan VCC-nya. Berapa arus yang mengalir?

## explain:lcd2004-supply-current

Kedua resistor terpasang seri: total 300 Ω. 5 V ÷ 300 Ω kira-kira 17 mA. Lampu latar adalah bagian terbesar dari arus itu.
