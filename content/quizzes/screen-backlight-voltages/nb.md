## title

Bakgrunnslys og motstandene deres

## summary

Bakgrunnslys-pinnen på en skjerm er en last med sin egen motstand inni. Sett en motstand foran og regn ut spenningen på pinnen.

## question:nokia-backlight-pin

En Nokia 5110 går på 3,3 V. En 100 Ω motstand går fra 3,3 V til bakgrunnslys-pinnen. Bakgrunnslyset har 330 Ω inni. Hva er spenningen på bakgrunnslys-pinnen?

## explain:nokia-backlight-pin

De to motstandene lager en spenningsdeler: 100 Ω over 330 Ω. Pinnen får 330 ÷ 430 av 3,3 V, som er omtrent 2,5 V.

## question:st7735-backlight-pin

En 1,8" TFT står på 5 V. En 300 Ω motstand går fra 5 V til LED-pinnen. Bakgrunnslyset trekker som 150 Ω. Hva er spenningen på LED-pinnen?

## explain:st7735-backlight-pin

Det er en spenningsdeler: 300 Ω over 150 Ω. Pinnen får 150 ÷ 450 av 5 V, som er omtrent 1,7 V. Bakgrunnslyset ville vært svakt.

## question:ili9341-backlight-pin

En 2,4" TFT står på 5 V. En 100 Ω motstand går fra 5 V til LED-pinnen. Det store bakgrunnslyset trekker som 68 Ω. Hva er spenningen på LED-pinnen?

## explain:ili9341-backlight-pin

Det er en spenningsdeler: 100 Ω over 68 Ω. Pinnen får 68 ÷ 168 av 5 V, som er omtrent 2,0 V. Den store skjermen tar mer strøm enn den lille, så den samme motstanden tar mer spenning.

## question:lcd1602-backlight-current

Bakgrunnslyset i en 16×2 LCD har en 100 Ω motstand inni, så en hvit LED som tar omtrent 3 V. En 220 Ω motstand går fra 5 V til A-pinnen, og K går til 0 V. Omtrent hvor mye strøm går det?

## explain:lcd1602-backlight-current

Motstandene legges sammen til 320 Ω. LED-en tar omtrent 3 V, så det er 2 V igjen over dem. 2 ÷ 320 er omtrent 6 mA. Det riktige svaret er litt annerledes fordi spenningsfallet over en LED endrer seg med strømmen.

## question:lcd2004-supply-current

En 20×4 LCD med ryggsekk trekker som en 200 Ω motstand. En 100 Ω motstand går mellom 5 V og VCC. Hvor mye strøm går det?

## explain:lcd2004-supply-current

De to motstandene står i serie: 300 Ω til sammen. 5 V ÷ 300 Ω er omtrent 17 mA. Bakgrunnslyset er den største delen av det.
