## title

Å drive en motor

## summary

En transistor slår en motor av og på, og en diode tar imot sparket når den stopper.

## overview

En motor trenger mye mer strøm enn en LED. En liten bryter eller en pinne på en mikrokontroller kan ikke bære den. Så en **transistor** tar det tunge arbeidet. En liten strøm inn i basen lar en stor strøm gå gjennom motoren.

En motor er også en spole av tråd. Når du kutter strømmen, skyver spolen tilbake. Den lager en kort, høy spenningstopp. Det er **sparket**. Det kan ødelegge transistoren.

En **frihjulsdiode** fikser dette. Den sitter over motoren, feil vei rundt. Vanligvis gjør den ingenting. Når sparket kommer, gir den strømmen en trygg vei rundt spolen.

## components

- **Batteripakke**: 4 × AA-celler, omtrent 6 V.
- **Bryter**: står i for en knapp eller en mikrokontrollerpinne. Den starter av.
- **Basemotstand**: 2,2 kΩ. Den begrenser basestrømmen.
- **Darlington-transistor**: en TIP120. Den slår motoren av og på.
- **DC-motor**: lasten.
- **Likeretterdiode**: frihjulsdioden, over motoren.

## circuit

Trykk på **Kjør**. Motoren står stille.

Velg bryteren og huk av for **Bryter på**. Motoren spinner opp. Det tar et øyeblikk, for den har vekt å flytte.

Slå av igjen. Motoren går seg ut til den står stille. Dioden tar sparket, så transistoren er trygg.

## maths

Basemotstanden bestemmer basestrømmen. Darlingtonen trenger omtrent 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Det er omtrent {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Transistoren gjør det om til en mye større motorstrøm.

En motor som snurrer lager sin egen spenning, **motspenningen**. Den presser mot batteriet. Så en motor som går tar mindre strøm enn en som sitter fast. Akkurat nå tar motoren {{ I(motor) }}, og effekten er {{ P(motor) }}.

## deeper:speed

For å endre hastigheten til en motor kan du slå den av og på veldig fort. Dette kalles **PWM**. Hvis den er på halve tiden, får motoren omtrent halve effekten. Dioden betyr enda mer her, fordi sparket kommer i hver syklus.
