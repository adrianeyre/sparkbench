## title

Dioden und Anzeigen mit Fehlern

## summary

Jede Schaltung sollte funktionieren, aber eine Sache ist falsch. Finde sie.

## question:guard-1n4007

Eine 1N4007-Diode schützt diese LED, aber die LED bleibt dunkel. Was ist falsch?

## hint:guard-1n4007

Sieh dir den Streifen auf der Diode an. In welche Richtung sollte er zeigen?

## explain:guard-1n4007

Die 1N4007 ist falsch herum eingebaut, also sperrt sie den Strom. Der Streifen (die Kathode) muss zur LED zeigen, weg von der Batterie.

## question:guard-bat85

Eine BAT85-Schottky-Diode speist diese LED, aber die LED bleibt dunkel. Was ist falsch?

## hint:guard-bat85

Eine Schottky-Diode ist trotzdem eine Diode. In welche Richtung zeigt ihr Streifen?

## explain:guard-bat85

Die BAT85 ist umgedreht, also sperrt sie den Strom. Dreh sie zurück, dann leuchtet die LED.

## question:zener-backwards

Eine 5,1-V-Z-Diode sollte 5,1 V für die LED halten, aber die LED bleibt dunkel. Was ist falsch?

## hint:zener-backwards

Eine Z-Diode hält ihre Spannung nur in Sperrrichtung: Streifen zu +.

## explain:zener-backwards

Die Z-Diode ist falsch herum eingebaut. In Durchlassrichtung verhält sie sich wie eine normale Diode und hält nur 0,7 V, was für die LED zu wenig ist. In Sperrrichtung hält sie 5,1 V.

## question:anode-common-to-minus

Segment a einer Anzeige mit gemeinsamer Anode und eine LED liegen in Reihe, und beide sollten leuchten, bleiben aber dunkel. Was ist falsch?

## hint:anode-common-to-minus

Wohin gehört das gemeinsame Bein einer Anzeige mit gemeinsamer Anode?

## explain:anode-common-to-minus

Das gemeinsame Bein liegt an −, aber eine Anzeige mit gemeinsamer Anode braucht es an +. Dann leuchtet jedes Segment, wenn es über seinen Widerstand nach − gezogen wird.

## question:rgb-common-to-minus

Das rote Bein einer RGB-LED mit gemeinsamer Anode und eine LED liegen in Reihe, und beide sollten leuchten, bleiben aber dunkel. Was ist falsch?

## hint:rgb-common-to-minus

Wohin gehört das gemeinsame Bein einer RGB-LED mit gemeinsamer Anode?

## explain:rgb-common-to-minus

Das gemeinsame Bein liegt an −, aber eine LED mit gemeinsamer Anode braucht es an +. Wenn beide Enden an − liegen, kann kein Strom fließen.

## question:bar-loose

Ein Segment einer Balkenanzeige und eine LED liegen in Reihe, und beide sollten leuchten, bleiben aber dunkel. Was ist falsch?

## hint:bar-loose

Prüfe, dass jedes Bein des leuchtenden Segments sich eine Spalte mit einem Draht teilt.

## explain:bar-loose

Das Kathodenbein des Segments steckt in einer eigenen Spalte. Nichts verbindet es mit der LED, also kann kein Strom durch das Segment fließen.

## question:bridge-ac-open

Ein Brückengleichrichter sollte die LED zum Leuchten bringen, aber die LED bleibt dunkel. Was ist falsch?

## hint:bridge-ac-open

Sieh dir die beiden ~-Beine der Brücke an.

## explain:bridge-ac-open

Ein ~-Bein der Brücke ist nicht mit der Versorgung verbunden. Die Brücke braucht beide ~-Beine angeschlossen, sonst kann kein Strom hindurchfließen.
