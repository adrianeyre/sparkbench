## title

Luces de fondo y sus resistencias

## summary

El pin de la luz de fondo de una pantalla es una carga con su propia resistencia interna. Pon una resistencia delante y calcula la tensión en el pin.

## question:nokia-backlight-pin

Una Nokia 5110 funciona con 3,3 V. Una resistencia de 100 Ω va de 3,3 V a su pin de luz de fondo. La luz de fondo tiene 330 Ω por dentro. ¿Qué tensión hay en el pin de la luz de fondo?

## explain:nokia-backlight-pin

Las dos resistencias forman un divisor: 100 Ω encima de 330 Ω. El pin recibe 330 ÷ 430 de 3,3 V, que son unos 2,5 V.

## question:st7735-backlight-pin

Una TFT de 1,8" está a 5 V. Una resistencia de 300 Ω va de 5 V a su pin LED. La luz de fondo consume como 150 Ω. ¿Qué tensión hay en el pin LED?

## explain:st7735-backlight-pin

Es un divisor: 300 Ω encima de 150 Ω. El pin recibe 150 ÷ 450 de 5 V, que son unos 1,7 V. La luz de fondo se vería tenue.

## question:ili9341-backlight-pin

Una TFT de 2,4" está a 5 V. Una resistencia de 100 Ω va de 5 V a su pin LED. La luz de fondo grande consume como 68 Ω. ¿Qué tensión hay en el pin LED?

## explain:ili9341-backlight-pin

Es un divisor: 100 Ω encima de 68 Ω. El pin recibe 68 ÷ 168 de 5 V, que son unos 2,0 V. La pantalla grande toma más corriente que la pequeña, así que la misma resistencia cae más.

## question:lcd1602-backlight-current

La luz de fondo de un LCD de 16×2 tiene una resistencia de 100 Ω por dentro y luego un LED blanco que cae unos 3 V. Una resistencia de 220 Ω va de 5 V a su pin A, y K va a 0 V. ¿Aproximadamente qué corriente circula?

## explain:lcd1602-backlight-current

Las resistencias suman 320 Ω. El LED toma unos 3 V, así que quedan 2 V en ellas. 2 ÷ 320 son unos 6 mA. La respuesta real es un poco distinta porque la caída de un LED cambia con la corriente.

## question:lcd2004-supply-current

Un LCD de 20×4 con mochila consume como una resistencia de 200 Ω. Una resistencia de 100 Ω va entre 5 V y su VCC. ¿Qué corriente circula?

## explain:lcd2004-supply-current

Las dos resistencias están en serie: 300 Ω en total. 5 V ÷ 300 Ω son unos 17 mA. La luz de fondo es la mayor parte de eso.
