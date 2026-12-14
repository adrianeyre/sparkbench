## title

Fehler bei der Lichtsteuerung

## summary

Ein Dimmer, ein Bewegungsmelder und ein Zeitschalter steuern je eine Lampe. Finde den einen Fehler.

## question:dimmer-down

Der Dimmer ist richtig verdrahtet, aber die Lampe ist dunkel. Was ist falsch?

## hint:dimmer-down

Sieh dir die Einstellungen des Dimmers an.

## explain:dimmer-down

Der Pegel des Dimmers steht auf 0 %, also lässt er nie Strom durch. Drehe ihn hoch, damit die Lampe leuchtet.

## question:dimmer-no-live

Die Lampe ist dunkel, egal auf welchem Pegel der Dimmer steht. Welcher Draht ist falsch?

## hint:dimmer-no-live

Folge der L-Klemme des Dimmers zurück zur Quelle.

## explain:dimmer-no-live

L des Dimmers hängt am Neutralleiter der Quelle, also hat er keinen Außenleiter zum Zerschneiden. Verbinde ihn mit L der Quelle.

## question:dimmer-bypassed

Der Lampenstromkreis des Dimmers hat sofort einen Kurzschluss, sobald der Strom an ist. Welcher Draht sollte nicht da sein?

## hint:dimmer-bypassed

Sieh dir die Klemme Lout des Dimmers an.

## explain:dimmer-bypassed

Ein zusätzlicher Draht verbindet Lout des Dimmers mit dem Neutralleiter der Quelle. Der Dimmer gibt ihm den Außenleiter, und der Strom ist riesig. Entferne den Draht.

## question:pir-override-short

Ein Bewegungsmelder und ein Handschalter speisen beide die Veranda-Lampe. Die Quelle ist kurzgeschlossen. Welcher Draht ist falsch?

## hint:pir-override-short

Folge der Klemme L1 des Handschalters.

## explain:pir-override-short

L1 des Handschalters geht an den Neutralleiter der Quelle, nicht an die Lampe. Ist der Schalter an, verbindet er Außenleiter mit Neutralleiter. Verbinde ihn mit L der Lampe.

## question:timer-override-dark

Ein Zeitschalter und ein Handschalter speisen beide eine Treppenlampe. Die Lampe ist dunkel. Welcher Draht ist falsch?

## hint:timer-override-dark

Folge der Klemme COM des Handschalters zurück zur Quelle.

## explain:timer-override-dark

COM des Handschalters geht an den Neutralleiter der Quelle, also hat er keinen Außenleiter, den er an die Lampe weitergeben kann. Verbinde ihn mit L der Quelle.
