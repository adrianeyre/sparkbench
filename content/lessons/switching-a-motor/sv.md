## title

Att driva en motor

## summary

En transistor slår på och av en motor, och en diod fångar sparken när den stannar.

## overview

En motor behöver mycket mer ström än en lysdiod. En liten brytare eller ett stift på en mikrokontroller klarar inte av den. Så en **transistor** gör grovjobbet. En liten ström in i dess bas låter en stor ström gå genom motorn.

En motor är också en spole av tråd. När du bryter strömmen trycker spolen tillbaka. Den gör en kort, hög spänningstopp. Det är **sparken**. Den kan förstöra transistorn.

En **frihjulsdiod** löser det. Den sitter över motorn, åt fel håll. Vanligtvis gör den ingenting. När sparken kommer ger den strömmen en säker väg runt spolen.

## components

- **Batteripack**: 4 × AA-celler, ungefär 6 V.
- **Brytare**: står för en knapp eller ett stift på en mikrokontroller. Den börjar avstängd.
- **Basmotstånd**: 2,2 kΩ. Det begränsar basströmmen.
- **Darlingtontransistor**: en TIP120. Den slår på och av motorn.
- **Likströmsmotor**: lasten.
- **Likriktardiod**: frihjulsdioden, över motorn.

## circuit

Tryck på **Kör**. Motorn står still.

Välj brytaren och bocka i **Slå på**. Motorn drar igång. Det tar en stund, för den har vikt att flytta.

Stäng av igen. Motorn rullar ut tills den stannar. Dioden tar sparken, så transistorn är säker.

## maths

Basmotståndet bestämmer basströmmen. Darlingtonen behöver ungefär 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Det blir ungefär {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Transistorn gör om det till en mycket större motorström.

En motor som snurrar skapar sin egen spänning, **motspänningen**. Den trycker mot batteriet. Så en motor som går tar mindre ström än en som fastnat. Just nu tar motorn {{ I(motor) }}, och effekten är {{ P(motor) }}.

## deeper:speed

För att ändra en motors hastighet slår du på och av den väldigt snabbt. Det kallas **PWM**. Om den är på halva tiden får motorn ungefär halva effekten. Dioden betyder ännu mer här, eftersom sparken kommer varje period.
