## title

Comment marche un thermostat

## summary

Un thermostat éteint un radiateur quand il fait assez chaud, et le rallume quand il refroidit.

## overview

Un radiateur seul devient de plus en plus chaud. Un **thermostat** l'en empêche. C'est un interrupteur qui sent la température.

À l'intérieur se trouve un **bilame** : deux métaux collés ensemble. Un métal s'allonge plus que l'autre quand il chauffe, alors la lame se courbe. Quand elle se courbe assez, elle écarte les contacts et le radiateur s'éteint. Quand elle refroidit, elle se redresse et les contacts se referment.

Ainsi le radiateur s'allume et s'éteint, et la température reste proche de la **température de consigne**.

## components

- **Secteur** : 230 V alternatif, avec une phase marron et un neutre bleu.
- **Thermostat** : réglé sur 60 °C. Il est posé sur la résistance, donc il sent sa température.
- **Résistance chauffante** : 1000 W. Seule, elle atteindrait 100 °C.

## circuit

Appuie sur **Lancer** et sélectionne la résistance chauffante. Regarde sa température monter.

Vers 60 °C, le thermostat s'ouvre avec un clic et la résistance refroidit un peu. Puis il se referme et la résistance chauffe de nouveau. Sélectionne le thermostat pour voir ses contacts.

Mets sa **Température de consigne** à 40 °C. La résistance se stabilise maintenant vers 40 °C.

## maths

La résistance chauffe vite au début, puis plus lentement. Laissée allumée, elle atteindrait {{ heater.maxTemperature : °C }}. Après un temps t, elle est à :

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ est son **temps de chauffe**, {{ heater.warmUpTime : s }}. Le thermostat s'ouvre à la consigne plus la moitié de l'écart, et se ferme à la consigne moins la moitié de l'écart :

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

L'écart entre les deux points de commutation s'appelle le **différentiel**, ou hystérésis. Sans lui, les contacts claqueraient des dizaines de fois par seconde juste à la consigne, et s'useraient. Un écart plus grand donne moins de clics mais une température qui varie davantage. Les thermostats d'ambiance utilisent environ 0,5 °C ; celui d'un four peut être de 10 °C.
