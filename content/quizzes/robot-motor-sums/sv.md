## title

Räkna på robotens motorer

## summary

Ett batteripack med fyra AA-celler driver robotens hjulmotorer. Räkna ut vad motorerna och status-LED:en får.

## question:motor-voltage

Ett pack med fyra celler på 1,5 V matar båda hjulmotorerna via en strömbrytare, sida vid sida. Vilken spänning når vänster motors L+-anslutning?

## explain:motor-voltage

Fyra celler i serie ger 4 × 1,5 V = 6 V. Sida vid sida får varje motor hela 6 V, minus lite som går förlorat inne i packet.

## question:motors-in-series

Nu sitter de två motorerna i serie över 6 V-packet: L− är kopplad till R+. Vilken spänning är det i punkten mellan dem?

## explain:motors-in-series

Två likadana motorer i serie delar spänningen lika, som två lika motstånd. Var och en tar 3 V, så punkten mellan dem ligger på 3 V.

## question:red-status-led

En röd status-LED (cirka 2 V) och ett motstånd på 470 Ω sitter över 6 V-matningen. Hur mycket ström tar LED:en?

## explain:red-status-led

Motståndet tar 6 V − 2 V = 4 V. Då är 4 V ÷ 470 Ω ≈ 8,5 mA.

## question:green-status-led

Byt till en grön status-LED (cirka 2,1 V) och ett motstånd på 330 Ω. Hur mycket ström tar den nu?

## explain:green-status-led

Motståndet tar 6 V − 2,1 V = 3,9 V. Då är 3,9 V ÷ 330 Ω ≈ 12 mA.
