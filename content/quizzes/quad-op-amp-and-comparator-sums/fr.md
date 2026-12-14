## title

Calculs avec ampli-ops quadruples et comparateurs

## summary

Le TL074 suit les règles du LM324. Le LM2903 et le LM2901 tirent leurs sorties au niveau bas.

## question:tl074-follower

Un ampli-op d’un TL074 est un suiveur. Son entrée vient de 10 kΩ au-dessus de 20 kΩ sous 9 V. Quelle est la tension sur sa sortie (broche 1) ?

## explain:tl074-follower

L’entrée est les deux tiers de 9 V : 6 V. Le suiveur la copie, donc la sortie est de 6 V.

## question:tl074-gain-load

Un ampli-op d’un TL074 a un gain de 2 et une entrée de 1,5 V. Quel courant traverse une charge de 2,2 kΩ sur sa sortie ?

## explain:tl074-gain-load

La sortie est 2 × 1,5 V = 3 V. La charge porte 3 V ÷ 2200 Ω, environ 1,4 mA.

## question:lm2903-plus

L’entrée + d’un LM2903 vient de 10 kΩ au-dessus de 4,7 kΩ, sous 9 V. Quelle est la tension sur son entrée + ?

## explain:lm2903-plus

La résistance de 4,7 kΩ reçoit 4,7 ÷ 14,7 de 9 V, soit environ 2,9 V.

## question:lm2903-led

L’entrée + du LM2903 (2,9 V) est sous son entrée − (4,5 V), donc sa sortie tire au niveau bas. Une LED jaune et 1 kΩ sont branchées de +9 V à la sortie. Quel courant traverse la LED ?

## explain:lm2903-led

Une sortie au niveau bas agit comme un interrupteur vers −. La résistance reçoit environ 9 − 1,8 = 7,2 V, donc 7,2 V ÷ 1000 Ω font environ 7,2 mA.

## question:lm2901-led

Un LM2901 est monté de la même façon, avec sa LED verte sur 470 Ω. Sa sortie tire au niveau bas. Quel courant traverse la LED ?

## explain:lm2901-led

La résistance reçoit environ 9 − 2 = 7 V, donc 7 V ÷ 470 Ω font environ 15 mA.

## question:lm2901-resistor

La sortie du LM2901 étant au niveau bas, quelle est la tension aux bornes de la résistance de 470 Ω de la LED ?

## explain:lm2901-resistor

La LED verte prend environ 2 V sur les 9 V, et la sortie au niveau bas n’en prend presque aucun. La résistance reçoit environ 7 V.
