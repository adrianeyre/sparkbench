## title

Einen Heizlüfter mit einem LS-Schalter absichern

## summary

Setze einen LS-Schalter in den Außenleiter zu einem Heizgerät, mit einem passenden Nennstrom.

## complete

Der LS-Schalter trägt die gesamten 8,7 A des Heizgeräts. Sein Nennstrom liegt darüber, also bleibt er an. Würde der Strom je weit über den Nennstrom steigen, würde er auslösen. Arbeite nie an echtem Netzstrom: Das hier ist eine Simulation.

## step:wire-the-mcb

Füge einen **LS-Schalter** hinzu. Verbinde L der Versorgung mit seiner Klemme **in** und seine Klemme **out** mit L des Heizgeräts.

## step:pick-a-rating

Wähle den LS-Schalter aus und prüfe, dass sein Nennstrom mindestens 10 A beträgt. Das Heizgerät zieht etwa 8,7 A. Drücke **Start**.

## tip:wire-the-mcb

Der LS-Schalter kommt in den Außenleiter, vor das Heizgerät.

## tip:pick-a-rating

Ändere die Einstellung für den Nennstrom des LS-Schalters, falls nötig, und drücke dann Start.

## hint:mcb-in

Verbinde L der Versorgung mit der Klemme in des LS-Schalters.

## hint:mcb-out

Verbinde die Klemme out des LS-Schalters mit L des Heizgeräts.

## hint:rating-low

Der Nennstrom ist zu klein für das Heizgerät. Stelle den LS-Schalter auf 10 A oder mehr.

## hint:heater-cold

Das Heizgerät zieht seinen Strom nicht. Läuft die Schaltung?

## deeper:mcb-curve

Ein LS-Schalter löst nicht in dem Moment aus, in dem er seinen Nennstrom überschreitet. Ein wenig darüber braucht er viele Sekunden, um warm zu werden und auszulösen. Ein großer Kurzschluss löst ihn sofort aus. So kann ein Heizgerät ohne Aufhebens einschalten, doch eine Leitung wird trotzdem nicht heiß.
