<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Nixie-Hochspannungsnetzteil** ist ein kleiner Aufwärtswandler. Er nimmt 9 bis 16 V aus einer normalen Versorgung und macht daraus etwa **170 V** Gleichspannung, die Nixie-Röhren zum Leuchten brauchen. Ein kleiner Trimmer stellt den Ausgang zwischen 140 und 200 V ein.

Verbinde VIN und GND mit deiner 12-V-Versorgung und HV mit dem Anodenwiderstand der Röhre. Der Eingang zieht mehr Strom, als der Ausgang liefert, weil der Wandler die Spannung erhöht: Die Leistung, die hineingeht, ist die Leistung, die herauskommt, plus ein wenig, das als Wärme verloren geht.

Er kann nur ein paar Milliampere liefern, aber das reicht gut für eine Reihe Röhren.

**Sicherheit:** 170 V können einen schmerzhaften, gefährlichen Schlag geben, und sein Kondensator bleibt nach dem Ausschalten noch eine Weile geladen. Berühre im echten Leben niemals den HV-Pin, solange er unter Spannung steht.

Er wird verwendet, um Nixie-Röhren zu versorgen.
