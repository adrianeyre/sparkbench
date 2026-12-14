## title

Drivrutiner och motorer som gått fel

## summary

Varje krets borde fungera, men en sak är fel. Hitta den.

## question:kicker-flyback

En transistor skulle utlösa den här 5 V-solenoiden när den slår på, men kretsen kortsluter. Vad är fel?

## hint:kicker-flyback

Titta på dioden över solenoiden. Åt vilket håll ska dess rand vetta?

## explain:kicker-flyback

Dioden sitter åt fel håll. Dess rand måste vetta mot +, så att den bara leder när spolen slår tillbaka. Vänd åt andra hållet kopplar den + till transistorn och kortsluter matningen.

## question:sn754410-enable

Den här SN754410 skulle få motorn att snurra, men motorn står still. Strömbrytaren är på. Vad är fel?

## hint:sn754410-enable

En brygga behöver sitt enable-stift högt innan den driver motorn.

## explain:sn754410-enable

Stift 1, enable-stiftet, är inte kopplat till +. När enable är låg förblir chipets utgångar av, oavsett vad ingångarna säger.

## question:tb6612-standby

Den här TB6612FNG skulle få motorn att snurra, men motorn står still. Vad är fel?

## hint:tb6612-standby

TB6612FNG har ett stift som slår på eller av hela chipet.

## explain:tb6612-standby

STBY, standby-stiftet, är inte kopplat till +. Chipet förblir i viloläge tills STBY går hög, så motorn får ingenting.

## question:l298n-ground

Den här L298N-modulen skulle få motorn att snurra, men ingenting händer. Vad är fel?

## hint:l298n-ground

En drivrutinsmodul behöver en väg tillbaka till matningens −-sida.

## explain:l298n-ground

Modulens GND-stift är inte kopplat till −-skenan. Utan jord kan ingen ström gå genom modulen, så motorn snurrar inte.

## question:uln2803-ground

En ULN2803 skulle tända lysdioden och dra in solenoiden, men båda förblir av. Vad är fel?

## hint:uln2803-ground

Chipet drar sina utgångar låga. Vart tar den strömmen vägen?

## explain:uln2803-ground

Stift 9, chipets jord, är inte kopplat till −. Varje utgångsbrytare slutar vid det stiftet, så ingenting kan ta emot ström.

## question:uln2003-led-backwards

En ULN2003-matris skulle tända den här röda lysdioden, men lysdioden förblir mörk. Vad är fel?

## hint:uln2003-led-backwards

Titta på lysdiodens ben. Åt vilket håll går strömmen genom den?

## explain:uln2003-led-backwards

Lysdioden sitter åt fel håll. Dess långa ben (anoden) måste vetta mot +-sidan och dess korta ben mot chipets utgång.
