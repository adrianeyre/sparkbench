## title

Eine Waschmaschine mit einem FI-Schalter schützen

## summary

Verdrahte einen FI-Schalter vor einer Waschmaschine, damit ein Fehlerstrom zur Erde sie abschaltet.

## complete

Der gesamte Strom der Waschmaschine geht über den Außenleiter des FI-Schalters hinaus und über seinen Neutralleiter zurück. Würde etwas zur Erde abfließen, würde der FI-Schalter es merken und auslösen. Arbeite nie an echter Netzspannung: das hier ist eine Simulation.

## step:wire-the-rcd-in

Füge einen **FI-Schalter** hinzu. Verbinde L der Versorgung mit seinem **Lin** und N der Versorgung mit seinem **Nin**.

## step:wire-the-washer

Verbinde **Lout** des FI-Schalters mit L der Waschmaschine und sein **Nout** mit N der Waschmaschine. E der Waschmaschine ist bereits geerdet.

## step:run-the-washer

Drücke **Start**. Die Waschmaschine zieht etwa 8,7 A durch den FI-Schalter, und nichts fließt ab.

## tip:wire-the-rcd-in

Sowohl der Außenleiter als auch der Neutralleiter gehen durch einen FI-Schalter.

## tip:wire-the-washer

Die Out-Klemmen sind auf der Seite des FI-Schalters, die zur Waschmaschine zeigt.

## tip:run-the-washer

Drücke Start und lass sie laufen.

## hint:rcd-live-in

Verbinde L der Versorgung mit Lin des FI-Schalters.

## hint:rcd-neutral-in

Verbinde N der Versorgung mit Nin des FI-Schalters.

## hint:washer-live

Verbinde Lout des FI-Schalters mit L der Waschmaschine.

## hint:washer-neutral

Verbinde Nout des FI-Schalters mit N der Waschmaschine.

## hint:washer-off

Es fließt kein Strom durch den FI-Schalter. Läuft die Schaltung?

## deeper:thirty-milliamps

Ein FI-Schalter vergleicht den Strom, der auf dem Außenleiter hinausgeht, mit dem Strom, der auf dem Neutralleiter zurückkommt. Sie sollten gleich sein. Fehlen 30 mA oder mehr, fließt Strom dort, wo er nicht soll, vielleicht durch einen Menschen. Der FI-Schalter schaltet den Strom in einem Bruchteil einer Sekunde ab.
