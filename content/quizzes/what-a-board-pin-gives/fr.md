## title

Ce que donne la broche d’une carte

## summary

Chaque carte a une broche d’alimentation à une tension fixe. Calcule ce qu’elle donne à une LED.

## question:uno-5v-current

La broche 5V d’une carte de type Uno alimente une résistance de 330 Ω et une LED rouge, qui chute d’environ 2 V. Quel courant circule ?

## explain:uno-5v-current

La résistance prend 5 V − 2 V = 3 V. Donc 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

La broche 5V d’une carte de type Mega alimente une résistance de 330 Ω et une LED. Quelle tension y a-t-il sur la broche 5V ?

## explain:mega-5v-pin

Le régulateur de la carte maintient la broche à 5 V. La LED prend un peu de courant, mais le régulateur est assez costaud pour que la tension reste à 5 V.

## question:pico-w-3v3-current

La broche 3V3 d’une carte de type Pico W alimente une résistance de 220 Ω et une LED rouge, qui chute d’environ 1,7 V. Quel courant circule ?

## explain:pico-w-3v3-current

La résistance prend 3,3 V − 1,7 V = 1,6 V. Donc 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

La broche 3V3 d’une carte de type ESP32-S3 alimente une résistance de 220 Ω et une LED. Quelle tension y a-t-il sur la broche 3V3 ?

## explain:esp32-s3-3v3-pin

Cette carte fonctionne en 3,3 V, pas en 5 V. Son régulateur maintient la broche 3V3 à 3,3 V pendant que la LED brille.

## question:esp32-3v3-current

La broche 3V3 d’une carte de type ESP32 alimente une résistance de 100 Ω et une LED rouge, qui chute d’environ 1,8 V. Quel courant circule ?

## explain:esp32-3v3-current

La résistance prend 3,3 V − 1,8 V = 1,5 V. Donc 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Une carte de type Pro Mini n’a pas de prise USB : un adaptateur USB-série (son cavalier sur 5 V) se branche donc sur ses broches VCC et GND. La broche VCC de la carte alimente aussi une résistance de 330 Ω et une LED rouge. Quelle tension y a-t-il sur la broche VCC ?

## explain:pro-mini-adapter-vcc

L’adaptateur transforme l’USB de l’ordinateur en alimentation et en liaison Serial pour la carte. Sa broche VCC transmet les 5 V de l’USB, donc le VCC de la carte est à environ 5 V pendant que la LED brille. La carte se passe de puce USB pour rester petite, et on branche l’adaptateur quand on en a besoin.
