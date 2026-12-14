## title

Blink en LED på en Pico W

## summary

Et kort i Pico W-stil har Wi-Fi, og dens egen lille LED henger på Wi-Fi-brikken. Koble en ekstra LED til pinne GP15 og se de to bytte på.

## complete

De to LED-ene bytter på. Programmet på Pico W setter sin egen LED og pinne GP15 motsatt hvert halve sekund. Den innebygde LED-en har ikke noe pinnenummer: den sitter på Wi-Fi-brikken, så MicroPython kaller den Pin("LED"). LED-en din trenger en motstand, for en pinne kan ikke begrense sin egen strøm.

## step:add-led

**Kortet i Pico W-stil** ligger på **Benk** med Programmet lastet. Velg det og les Programmet. Legg til en **motstand** fra pinne **GP15** til det lange benet (anoden) på en **LED**. Sett det korte benet på LED-en i kolonnen til kortets **GND**-pinne. Trykk på **Hint** for å se hvor de skal.

## step:run

Trykk på **Kjør**. Se på LED-en din og den lille på kortet. De bytter på.

## tip:run

Trykk på **Kjør** og se de to LED-ene bytte på.

## hint:needs-led

Dra en **LED** fra skuffen **Deler**.

## hint:needs-resistor

Dra en **motstand** fra skuffen **Deler**.

## hint:led-not-wired

Motstanden og LED-en må lage én vei fra kortets **GP15**-pinne til **GND**-pinnen. LED-ens lange ben (anoden) må vende mot motstanden.

## hint:led-dark

Trykk på **Kjør** og vent et sekund. LED-en lyser mens kortet holder GP15 høy.

## deeper:why-resistor

En pinne på kortet gir 3,3 V. En rød LED tar omtrent 2 V, så motstanden tar resten:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Det er lyst nok og trygt. En pinne kan ikke gi mye mer enn 12 mA, så motstanden holder også kortet fornøyd.
