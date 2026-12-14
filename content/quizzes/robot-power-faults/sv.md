## title

Strömfel på roboten

## summary

En strömbrytare skickar ström från ett batteripack till robotens två hjulmotorer, med en LED som visar att den är på. Hitta felet.

## question:switch-off

Robotens hjul snurrar inte och status-LED:en är mörk. Vad är fel?

## hint:switch-off

Titta på strömbrytaren mellan packet och roboten.

## explain:switch-off

Strömbrytaren är av, så kretsen från packet är bruten. Markera den och kryssa i **Slå på**: hjulen snurrar och LED:en lyser.

## question:loose-switch

Strömbrytaren är på, men robotens hjul snurrar inte och status-LED:en är mörk. Vad är fel?

## hint:loose-switch

Titta var strömbrytarens ben går.

## explain:loose-switch

Ett ben på strömbrytaren sitter i en rad för sig, så det är inte kopplat till något. Strömmen kan inte nå roboten förrän benet sitter i samma rad som robotens Kablar.

## question:status-led-backwards

Hjulen snurrar, men status-LED:en förblir mörk. Vad är fel?

## hint:status-led-backwards

En LED släpper bara igenom ström åt ett håll.

## explain:status-led-backwards

LED:en sitter åt fel håll. Dess långa ben (anoden) måste vara vänt mot den kopplade + sidan. Vänd på den, så visar den att roboten har ström.

## question:short-across-pack

En kabel lades till, och nu blir batteripacket varmt och roboten gör ingenting. Vad är fel?

## hint:short-across-pack

Leta efter en kabel som kopplar + direkt till −.

## explain:short-across-pack

En kabel kopplar + sidan direkt till − sidan. Det är en kortslutning: packet driver en enorm ström genom kabeln och ingenting når roboten. Ta bort kabeln.
