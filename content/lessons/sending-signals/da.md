## title

Send signaler

## summary

Et board sender en besked i glimt af infrarødt lys, og et andet læser den.

## overview

En tv-fjernbetjening har ingen ledning til tv'et. Den sender sin besked som glimt af **infrarødt lys**. Du kan ikke se det, men tv'et kan.

Glimtene er ikke tilfældige. De danner et mønster af korte og lange pauser. Det er en kode. Senderen laver koden, og modtageren læser den igen. Begge skal være enige om koden. Fjernbetjeninger bruger ofte en, der hedder **NEC**.

Modtageren er en lille del med en sensor og en chip i ét. Den ignorerer jævnt lys og lytter efter mønstret. Den sender det rene resultat til et ben på et board.

## components

- **Batteri**: 9 V, til begge boards.
- **Senderboard**: en mikrocontroller med et program. Den sender tasterne 1, 2 og 3, en i sekundet.
- **Modstand**: 220 Ω, så den infrarøde LED holdes sikker.
- **Infrarød LED**: sender glimtene.
- **IR-modtager**: læser glimtene.
- **Modtagerboard**: en anden mikrocontroller. Dens program læser hver besked og skifter LED'en.
- **LED og modstand**: gul, med 330 Ω.

## circuit

Tryk på **Kør**, og åbn **Serial-monitor** for modtagerboardet. Hvert sekund viser det en ny tast: 12, 24 og 94.

Hver gang skifter den gule LED. Ingen ledning forbinder de to boards' signaler. Beskeden krydser mellemrummet som lys.

Vælg hvert board for at læse dets program. Vend den infrarøde LED forkert, og intet kommer igennem.

## maths

Den infrarøde LED har omkring 1,2 V over sig. Modstanden tager resten af 5 V-benet:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Koden sendes med omkring 38 000 glimt i sekundet. Det er **bærebølgen**. Modtageren lytter kun efter den hastighed. Så en lampe eller solen snyder den ikke.

En NEC-besked har 32 bit. Hver bit tager omkring 1,1 til 2,2 ms. Så en besked varer omkring {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Lys er kun én måde at sende et signal på. To boards kan også tale sammen over ledninger. Det kaldes **seriel**, med én ledning til hver retning. Radio gør det uden ledninger og uden frit udsyn. Alle gør det samme job. En sender laver en besked om til et mønster, og en modtager laver mønstret om til beskeden igen.
