## title

Dioder och displayer med fel

## summary

Varje krets borde fungera, men en sak är fel. Hitta den.

## question:guard-1n4007

En 1N4007-diod skyddar den här lysdioden, men lysdioden förblir mörk. Vad är fel?

## hint:guard-1n4007

Titta på randen på dioden. Åt vilket håll ska den vetta?

## explain:guard-1n4007

1N4007 sitter åt fel håll, så den blockerar strömmen. Randen (katoden) måste vetta mot lysdioden, bort från batteriet.

## question:guard-bat85

En BAT85 Schottky-diod matar den här lysdioden, men lysdioden förblir mörk. Vad är fel?

## hint:guard-bat85

En Schottky-diod är fortfarande en diod. Åt vilket håll vetter dess rand?

## explain:guard-bat85

BAT85 är vänd fel, så den blockerar strömmen. Vänd tillbaka den så tänds lysdioden.

## question:zener-backwards

En 5,1 V zenerdiod ska hålla 5,1 V till lysdioden, men lysdioden förblir mörk. Vad är fel?

## hint:zener-backwards

En zenerdiod håller sin spänning bara när den är backad: rand mot +.

## explain:zener-backwards

Zenerdioden sitter åt fel håll. Framåtriktad fungerar den som en vanlig diod och håller bara 0,7 V, vilket är för lite för lysdioden. Backad håller den 5,1 V.

## question:anode-common-to-minus

Segment a på en display med gemensam anod och en lysdiod sitter i serie, och båda borde lysa, men de förblir mörka. Vad är fel?

## hint:anode-common-to-minus

Vart ska det gemensamma benet på en display med gemensam anod gå?

## explain:anode-common-to-minus

Det gemensamma benet sitter på −, men en display med gemensam anod behöver det på +. Då lyser varje segment när det dras ned till − genom sitt motstånd.

## question:rgb-common-to-minus

Det röda benet på en RGB-lysdiod med gemensam anod och en lysdiod sitter i serie, och båda borde lysa, men de förblir mörka. Vad är fel?

## hint:rgb-common-to-minus

Vart ska det gemensamma benet på en RGB-lysdiod med gemensam anod gå?

## explain:rgb-common-to-minus

Det gemensamma benet sitter på −, men en lysdiod med gemensam anod behöver det på +. Med båda ändarna på − kan ingen ström flyta.

## question:bar-loose

Ett segment i en stapelgraf och en lysdiod sitter i serie, och båda borde lysa, men de förblir mörka. Vad är fel?

## hint:bar-loose

Kolla att varje ben på det tända segmentet delar kolumn med en kabel.

## explain:bar-loose

Segmentets katodben sitter i en egen kolumn. Ingenting kopplar det till lysdioden, så ingen ström kan flyta genom segmentet.

## question:bridge-ac-open

En brolikriktare borde tända lysdioden, men lysdioden förblir mörk. Vad är fel?

## hint:bridge-ac-open

Titta på brons två ~-ben.

## explain:bridge-ac-open

Ett ~-ben på bron är inte kopplat till matningen. Bron behöver båda ~-benen anslutna, annars kan ingen ström flyta genom den.
