## title

Rétroéclairages et leurs résistances

## summary

La broche de rétroéclairage d’un écran est une charge avec sa propre résistance à l’intérieur. Mets une résistance devant et calcule la tension sur la broche.

## question:nokia-backlight-pin

Un Nokia 5110 fonctionne en 3,3 V. Une résistance de 100 Ω va de 3,3 V à sa broche de rétroéclairage. Le rétroéclairage a 330 Ω à l’intérieur. Quelle est la tension sur la broche de rétroéclairage ?

## explain:nokia-backlight-pin

Les deux résistances forment un diviseur : 100 Ω au-dessus de 330 Ω. La broche reçoit 330 ÷ 430 de 3,3 V, soit environ 2,5 V.

## question:st7735-backlight-pin

Un TFT de 1,8" est alimenté en 5 V. Une résistance de 300 Ω va de 5 V à sa broche LED. Le rétroéclairage consomme comme 150 Ω. Quelle est la tension sur la broche LED ?

## explain:st7735-backlight-pin

C’est un diviseur : 300 Ω au-dessus de 150 Ω. La broche reçoit 150 ÷ 450 de 5 V, soit environ 1,7 V. Le rétroéclairage serait faible.

## question:ili9341-backlight-pin

Un TFT de 2,4" est alimenté en 5 V. Une résistance de 100 Ω va de 5 V à sa broche LED. Le grand rétroéclairage consomme comme 68 Ω. Quelle est la tension sur la broche LED ?

## explain:ili9341-backlight-pin

C’est un diviseur : 100 Ω au-dessus de 68 Ω. La broche reçoit 68 ÷ 168 de 5 V, soit environ 2,0 V. Le grand écran prend plus de courant que le petit, donc la même résistance chute davantage.

## question:lcd1602-backlight-current

Le rétroéclairage d’un LCD 16×2 a une résistance de 100 Ω à l’intérieur, puis une LED blanche qui chute d’environ 3 V. Une résistance de 220 Ω va de 5 V à sa broche A, et K va à 0 V. Quel courant circule environ ?

## explain:lcd1602-backlight-current

Les résistances s’additionnent : 320 Ω. La LED prend environ 3 V, donc il reste 2 V à leurs bornes. 2 ÷ 320 font environ 6 mA. La vraie réponse est un peu différente, car la chute de tension d’une LED change avec le courant.

## question:lcd2004-supply-current

Un LCD 20×4 avec son module d’interface consomme comme une résistance de 200 Ω. Une résistance de 100 Ω se trouve entre 5 V et sa broche VCC. Quel courant circule ?

## explain:lcd2004-supply-current

Les deux résistances sont en série : 300 Ω en tout. 5 V ÷ 300 Ω font environ 17 mA. Le rétroéclairage en représente la plus grande partie.
