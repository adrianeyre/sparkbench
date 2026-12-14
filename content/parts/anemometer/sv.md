<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **skålanemometer** mäter vindhastighet. Tre skålar på en axel snurrar i vinden, och en magnet på axeln sluter en reedbrytare en gång per varv. Brytaren sluts en gång per sekund för varje 2,4 km/h vind.

Den har två trådar, A och B: brytarens två ändar. Koppla den ena till en Pinne på kortet som är inställd som INPUT_PULLUP och den andra till GND; Pinnen läser LÅG medan brytaren är sluten (här under halva varje varv). Räkna de fallande flankerna, helst med ett avbrott, under några sekunder: km/h = slutningar per sekund × 2,4.

Ställ in **Vindhastighet** under en Körning. Den sitter ihop med vindflöjeln och regnmätaren i en väderstation.
