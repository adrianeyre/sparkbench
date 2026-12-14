## title

Retroilluminazioni e i loro resistori

## summary

Il pin della retroilluminazione di uno schermo è un carico con un resistore proprio all’interno. Metti un resistore davanti e calcola la tensione sul pin.

## question:nokia-backlight-pin

Un Nokia 5110 funziona a 3,3 V. Un resistore da 100 Ω va da 3,3 V al suo pin della retroilluminazione. La retroilluminazione ha 330 Ω all’interno. Qual è la tensione sul pin della retroilluminazione?

## explain:nokia-backlight-pin

I due resistori formano un partitore: 100 Ω sopra 330 Ω. Il pin riceve 330 ÷ 430 di 3,3 V, cioè circa 2,5 V.

## question:st7735-backlight-pin

Un TFT da 1,8" è a 5 V. Un resistore da 300 Ω va da 5 V al suo pin LED. La retroilluminazione assorbe come 150 Ω. Qual è la tensione sul pin LED?

## explain:st7735-backlight-pin

È un partitore: 300 Ω sopra 150 Ω. Il pin riceve 150 ÷ 450 di 5 V, cioè circa 1,7 V. La retroilluminazione sarebbe fioca.

## question:ili9341-backlight-pin

Un TFT da 2,4" è a 5 V. Un resistore da 100 Ω va da 5 V al suo pin LED. La grande retroilluminazione assorbe come 68 Ω. Qual è la tensione sul pin LED?

## explain:ili9341-backlight-pin

È un partitore: 100 Ω sopra 68 Ω. Il pin riceve 68 ÷ 168 di 5 V, cioè circa 2,0 V. Lo schermo grande prende più corrente di quello piccolo, quindi lo stesso resistore fa cadere di più.

## question:lcd1602-backlight-current

La retroilluminazione di un LCD 16×2 ha un resistore da 100 Ω all’interno, poi un LED bianco che fa cadere circa 3 V. Un resistore da 220 Ω va da 5 V al suo pin A, e K va a 0 V. Circa quale corrente scorre?

## explain:lcd1602-backlight-current

I resistori si sommano: 320 Ω. Il LED prende circa 3 V, quindi ne restano 2 V ai loro capi. 2 ÷ 320 fanno circa 6 mA. La risposta reale è un po’ diversa perché la caduta di un LED cambia con la corrente.

## question:lcd2004-supply-current

Un LCD 20×4 con backpack assorbe come un resistore da 200 Ω. Un resistore da 100 Ω sta tra 5 V e il suo VCC. Quale corrente scorre?

## explain:lcd2004-supply-current

I due resistori sono in serie: 300 Ω in tutto. 5 V ÷ 300 Ω fanno circa 17 mA. La retroilluminazione è la parte più grande di questa corrente.
