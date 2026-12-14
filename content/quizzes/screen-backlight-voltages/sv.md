## title

Bakgrundsbelysningar och deras motstånd

## summary

Bakgrundsbelysningens ben på en skärm är en last med ett eget motstånd inuti. Sätt ett motstånd framför och räkna ut spänningen på benet.

## question:nokia-backlight-pin

En Nokia 5110 går på 3,3 V. Ett 100 Ω-motstånd går från 3,3 V till dess bakgrundsbelysningsben. Bakgrundsbelysningen har 330 Ω inuti. Vilken spänning är det på bakgrundsbelysningens ben?

## explain:nokia-backlight-pin

De två motstånden bildar en spänningsdelare: 100 Ω över 330 Ω. Benet får 330 ÷ 430 av 3,3 V, vilket är ungefär 2,5 V.

## question:st7735-backlight-pin

En 1,8" TFT sitter på 5 V. Ett 300 Ω-motstånd går från 5 V till dess LED-ben. Bakgrundsbelysningen drar ström som 150 Ω. Vilken spänning är det på LED-benet?

## explain:st7735-backlight-pin

Det är en spänningsdelare: 300 Ω över 150 Ω. Benet får 150 ÷ 450 av 5 V, vilket är ungefär 1,7 V. Bakgrundsbelysningen skulle vara svag.

## question:ili9341-backlight-pin

En 2,4" TFT sitter på 5 V. Ett 100 Ω-motstånd går från 5 V till dess LED-ben. Den stora bakgrundsbelysningen drar ström som 68 Ω. Vilken spänning är det på LED-benet?

## explain:ili9341-backlight-pin

Det är en spänningsdelare: 100 Ω över 68 Ω. Benet får 68 ÷ 168 av 5 V, vilket är ungefär 2,0 V. Den stora skärmen tar mer ström än den lilla, så samma motstånd tappar mer.

## question:lcd1602-backlight-current

Bakgrundsbelysningen i en 16×2 LCD har ett 100 Ω-motstånd inuti, sedan en vit LED som tappar ungefär 3 V. Ett 220 Ω-motstånd går från 5 V till dess A-ben, och K går till 0 V. Ungefär vilken ström flyter?

## explain:lcd1602-backlight-current

Motstånden summerar till 320 Ω. LED:en tar ungefär 3 V, så 2 V blir kvar över dem. 2 ÷ 320 är ungefär 6 mA. Det riktiga svaret är lite annorlunda eftersom en LED:s spänningsfall ändras med strömmen.

## question:lcd2004-supply-current

En 20×4 LCD med backpack drar ström som ett 200 Ω-motstånd. Ett 100 Ω-motstånd sitter mellan 5 V och dess VCC. Vilken ström flyter?

## explain:lcd2004-supply-current

De två motstånden sitter i serie: 300 Ω totalt. 5 V ÷ 300 Ω är ungefär 17 mA. Bakgrundsbelysningen är den största delen av det.
