## title

Baggrundslys og deres modstande

## summary

Et skærms baggrundslys-ben er en belastning med sin egen modstand indeni. Sæt en modstand foran og find spændingen på benet.

## question:nokia-backlight-pin

En Nokia 5110 kører på 3,3 V. En modstand på 100 Ω går fra 3,3 V til dens baggrundslys-ben. Baggrundslyset har 330 Ω indeni. Hvad er spændingen på baggrundslys-benet?

## explain:nokia-backlight-pin

De to modstande danner en spændingsdeler: 100 Ω over 330 Ω. Benet får 330 ÷ 430 af 3,3 V, hvilket er omkring 2,5 V.

## question:st7735-backlight-pin

En 1,8" TFT sidder på 5 V. En modstand på 300 Ω går fra 5 V til dens LED-ben. Baggrundslyset trækker som 150 Ω. Hvad er spændingen på LED-benet?

## explain:st7735-backlight-pin

Det er en spændingsdeler: 300 Ω over 150 Ω. Benet får 150 ÷ 450 af 5 V, hvilket er omkring 1,7 V. Baggrundslyset ville være svagt.

## question:ili9341-backlight-pin

En 2,4" TFT sidder på 5 V. En modstand på 100 Ω går fra 5 V til dens LED-ben. Det store baggrundslys trækker som 68 Ω. Hvad er spændingen på LED-benet?

## explain:ili9341-backlight-pin

Det er en spændingsdeler: 100 Ω over 68 Ω. Benet får 68 ÷ 168 af 5 V, hvilket er omkring 2,0 V. Den store skærm tager mere strøm end den lille, så den samme modstand taber mere.

## question:lcd1602-backlight-current

Baggrundslyset i et 16×2 LCD har en modstand på 100 Ω indeni og derefter en hvid LED, der taber omkring 3 V. En modstand på 220 Ω går fra 5 V til dens A-ben, og K går til 0 V. Omtrent hvilken strøm løber der?

## explain:lcd1602-backlight-current

Modstandene lægges sammen til 320 Ω. LED'en tager omkring 3 V, så der er 2 V tilbage over dem. 2 ÷ 320 er omkring 6 mA. Det rigtige svar er lidt anderledes, fordi en LED's spændingsfald ændrer sig med strømmen.

## question:lcd2004-supply-current

Et 20×4 LCD med en backpack trækker som en modstand på 200 Ω. En modstand på 100 Ω sidder mellem 5 V og dens VCC. Hvilken strøm løber der?

## explain:lcd2004-supply-current

De to modstande sidder i serie: 300 Ω i alt. 5 V ÷ 300 Ω er omkring 17 mA. Baggrundslyset er den største del af det.
