## title

Sende signaler

## summary

Ett kort sender en melding i glimt av infrarødt lys, og et annet leser den.

## overview

En TV-fjernkontroll har ingen ledning til TV-en. Den sender meldingen sin som glimt av **infrarødt lys**. Du kan ikke se det, men TV-en kan.

Glimtene er ikke tilfeldige. De lager et mønster av korte og lange pauser. Det er en kode. Senderen lager koden, og mottakeren leser den tilbake. Begge må være enige om koden. Fjernkontroller bruker ofte en som heter **NEC**.

Mottakeren er en liten del med en sensor og en brikke i ett. Den ignorerer jevnt lys og lytter etter mønsteret. Den sender det rene resultatet til en pinne på et kort.

## components

- **Batteri**: 9 V, til begge kortene.
- **Senderkort**: en mikrokontroller med et program. Det sender tastene 1, 2 og 3, en i sekundet.
- **Motstand**: 220 Ω, for å holde den infrarøde LED-en trygg.
- **Infrarød LED**: sender glimtene.
- **IR-mottaker**: leser glimtene.
- **Mottakerkort**: en ny mikrokontroller. Programmet leser hver melding og snur LED-en.
- **LED og motstand**: gul, med 330 Ω.

## circuit

Trykk på **Kjør** og åpne **Seriemonitor** for mottakerkortet. Hvert sekund viser det en ny tast: 12, 24 og 94.

Hver gang snur den gule LED-en. Ingen ledning kobler signalene til de to kortene. Meldingen krysser gapet som lys.

Velg hvert kort for å lese programmet. Snu den infrarøde LED-en feil vei, så kommer ingenting gjennom.

## maths

Den infrarøde LED-en har omtrent 1,2 V over seg. Motstanden tar resten av 5 V-pinnen:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Koden sendes med omtrent 38 000 glimt i sekundet. Det er **bærebølgen**. Mottakeren lytter bare etter den farten. Så en lampe eller sola lurer den ikke.

En NEC-melding har 32 biter. Hver bit tar omtrent 1,1 til 2,2 ms. Så én melding varer omtrent {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Lys er bare én måte å sende et signal på. To kort kan også snakke sammen over ledninger. Det kalles **seriell**, med én ledning for hver retning. Radio gjør det uten ledninger og uten siktlinje. Alle gjør den samme jobben. En sender gjør en melding om til et mønster, og en mottaker gjør mønsteret om til meldingen igjen.
