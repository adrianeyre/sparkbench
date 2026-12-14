<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-siffrig 7-segmentsdisplay** har fyra siffror i ett block, på bara 12 stift. På den här versionen med gemensam katod har varje siffra ett eget gemensamt stift (D1 till D4), kopplat till katoderna på dess åtta lysdioder. Segmentstiften (a till g och dp) delas av alla fyra siffrorna.

Därför kan du inte tända alla fyra siffrorna på en gång med olika tal. I stället **multiplexar** du: dra en siffras stift lågt, ställ in segmenten för dess tal, vänta några millisekunder och gå sedan vidare till nästa siffra. Görs det tillräckligt snabbt blandar ditt öga ihop blinkningarna och alla fyra siffrorna ser tända ut. Det kallas synens tröghet.

Sätt ett motstånd på varje segmentstift, inte på siffrornas stift, så att varje segment får samma säkra ström. Varje siffra lyser bara en fjärdedel av tiden, så den ser lite svagare ut än en ensam siffra.

Den används för klockor, timers och räknare.
