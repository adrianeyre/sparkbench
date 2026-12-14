<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF9540** er en P-kanals MOSFET. Den virker motsatt vei av en N-kanals. Den slår seg på når gaten trekkes godt under source. Så den bryter +-siden av en last, og det kalles høysidebryting.

Den kommer i en TO-220-kapsel med en metallflik. Med skriften mot deg og bena ned er bena gate, drain og source. Metallfliken er koblet til drain.

Koble source til + og lasten fra drain til jord. En motstand fra gaten til source holder den av. Trekk gaten omtrent 10 V lavere for å slå den på.

En pinne på et kort klarer ikke det alene når forsyningen er høyere enn kortets egen spenning. Bruk en liten N-kanals MOSFET eller en NPN-transistor til å trekke gaten ned.
