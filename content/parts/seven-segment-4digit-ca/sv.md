<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-siffrig 7-segmentsdisplay** har fyra siffror i ett block, på bara 12 stift. På den här versionen med gemensam anod har varje siffra ett eget gemensamt stift (D1 till D4), kopplat till anoderna på dess åtta lysdioder. Segmentstiften (a till g och dp) delas av alla fyra siffrorna.

Det är skillnaden mot versionen med gemensam katod: här väljs en siffra genom att dess stift drivs **högt**, och ett segment lyser när dess stift drivs **lågt**. Ett Program skrivet för den ena visar inte rätt sak på den andra förrän nivåerna har bytts.

För att visa fyra olika siffror **multiplexar** du: välj en siffra, ställ in dess segment, vänta några millisekunder och gå sedan vidare. Görs det tillräckligt snabbt blandar ditt öga ihop dem till ett stadigt tal. Sätt ett motstånd på varje segmentstift.

Den används för klockor, timers och räknare.
