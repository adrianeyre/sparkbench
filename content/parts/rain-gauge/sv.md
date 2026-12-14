<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **regnmätare med vippskål** mäter nederbörd. En tratt droppar regn i en liten gungbräda med en skål på varje sida. När den ena fylls med 0,2794 mm regn vippar den, töms och för in den andra under tratten, och en magnet på den sluter en reedbrytare ett ögonblick.

Den har två trådar, A och B: brytarens två ändar. Koppla den ena till en Pinne på kortet som är inställd som INPUT_PULLUP och den andra till GND, och räkna varje kort LÅG puls, helst med ett avbrott: nederbörd i mm = vippningar × 0,2794.

Ställ in **Nederbörd** i mm/h under en Körning; kraftigt regn är 10 mm/h eller mer.
