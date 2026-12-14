## title

Hintergrundbeleuchtungen und ihre Widerstände

## summary

Der Pin für die Hintergrundbeleuchtung eines Displays ist eine Last mit einem eigenen Widerstand im Inneren. Setze einen Widerstand davor und berechne die Spannung am Pin.

## question:nokia-backlight-pin

Ein Nokia 5110 läuft mit 3,3 V. Ein 100-Ω-Widerstand liegt zwischen 3,3 V und seinem Pin für die Hintergrundbeleuchtung. Die Beleuchtung hat innen 330 Ω. Wie hoch ist die Spannung am Pin der Hintergrundbeleuchtung?

## explain:nokia-backlight-pin

Die beiden Widerstände bilden einen Spannungsteiler: 100 Ω über 330 Ω. Der Pin bekommt 330 ÷ 430 von 3,3 V, also etwa 2,5 V.

## question:st7735-backlight-pin

Ein 1,8-Zoll-TFT hängt an 5 V. Ein 300-Ω-Widerstand liegt zwischen 5 V und seinem LED-Pin. Die Hintergrundbeleuchtung zieht Strom wie 150 Ω. Wie hoch ist die Spannung am LED-Pin?

## explain:st7735-backlight-pin

Es ist ein Spannungsteiler: 300 Ω über 150 Ω. Der Pin bekommt 150 ÷ 450 von 5 V, also etwa 1,7 V. Die Hintergrundbeleuchtung wäre schwach.

## question:ili9341-backlight-pin

Ein 2,4-Zoll-TFT hängt an 5 V. Ein 100-Ω-Widerstand liegt zwischen 5 V und seinem LED-Pin. Die große Hintergrundbeleuchtung zieht Strom wie 68 Ω. Wie hoch ist die Spannung am LED-Pin?

## explain:ili9341-backlight-pin

Es ist ein Spannungsteiler: 100 Ω über 68 Ω. Der Pin bekommt 68 ÷ 168 von 5 V, also etwa 2,0 V. Das große Display zieht mehr Strom als das kleine, darum fällt am selben Widerstand mehr ab.

## question:lcd1602-backlight-current

Die Hintergrundbeleuchtung eines 16×2-LCDs hat innen einen 100-Ω-Widerstand, dann eine weiße LED, an der etwa 3 V abfallen. Ein 220-Ω-Widerstand liegt zwischen 5 V und seinem A-Pin, und K liegt an 0 V. Wie viel Strom fließt ungefähr?

## explain:lcd1602-backlight-current

Die Widerstände ergeben zusammen 320 Ω. Die LED nimmt etwa 3 V, also bleiben 2 V über ihnen. 2 ÷ 320 sind etwa 6 mA. Die echte Antwort weicht etwas ab, weil sich der Spannungsabfall einer LED mit dem Strom ändert.

## question:lcd2004-supply-current

Ein 20×4-LCD mit Backpack zieht Strom wie ein 200-Ω-Widerstand. Ein 100-Ω-Widerstand liegt zwischen 5 V und seinem VCC. Welcher Strom fließt?

## explain:lcd2004-supply-current

Die beiden Widerstände liegen in Reihe: zusammen 300 Ω. 5 V ÷ 300 Ω sind etwa 17 mA. Die Hintergrundbeleuchtung macht davon den größten Teil aus.
