<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **högspänningsmatning för nixierör** är en liten uppspänningsomvandlare. Den tar 9 till 16 V från en vanlig matning och gör om det till ungefär **170 V** likspänning, som nixierör behöver för att lysa. En liten trimpotentiometer ställer in utgången mellan 140 och 200 V.

Koppla VIN och GND till din 12 V-matning, och HV till rörets anodmotstånd. Ingången drar mer ström än utgången ger, eftersom omvandlaren höjer spänningen: effekten in är effekten ut, plus lite som går förlorat som värme.

Den kan bara ge några milliampere, men det räcker gott för en rad rör.

**Säkerhet:** 170 V kan ge en smärtsam, farlig stöt, och dess kondensator förblir laddad en stund efter att du har slagit av. I verkligheten ska du aldrig röra HV-stiftet medan den har ström.

Den används för att driva nixierör.
