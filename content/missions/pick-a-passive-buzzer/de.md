## title

Wähle einen passiven Summer

## summary

Ein passiver Summer hat keine eigene Melodie. Ein 555-Timer gibt ihm ein Signal, und er spielt in dieser Tonhöhe.

## complete

Dein Summer spielt einen Ton. Der 555 schaltet seinen Ausgang hunderte Male pro Sekunde ein und aus. Ein passiver Summer folgt diesem Signal, also ist der Ton der, den der Timer vorgibt. Ein magnetischer Summer und ein Mini-Piezosummer funktionieren genauso, mit anderem Klang und anderem Strom.

## step:add-capacitor

Der 555-Timer und seine zwei Widerstände sind bereit. Setze einen **Keramikkondensator** von den Pins 2 und 6 des Timers an die −-Schiene. Seine 100 nF sind genau richtig.

## step:add-buzzer

Setze einen **passiven Summer** vom Ausgang des Timers (Pin 3) an die −-Schiene. Ein **magnetischer Summer** oder ein **Mini-Piezosummer** geht auch. Drücke **Start**.

## hint:needs-capacitor

Ziehe einen **Keramikkondensator** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:capacitor-not-on-timer

Ein Beinchen des Kondensators muss mit dem Draht von den Pins 2 und 6 eine Spalte teilen. Das andere Beinchen geht an die −-Schiene.

## hint:needs-buzzer

Ziehe einen **passiven Summer** aus der Schublade **Bauteile**.

## hint:buzzer-not-on-output

Das +-Beinchen des Summers muss mit Pin 3 des Timers eine Spalte teilen.

## hint:buzzer-not-to-minus

Das −-Beinchen des Summers muss an die −-Schiene.

## hint:keep-running

Lass die Schaltung noch etwas länger laufen.

## hint:no-sound

Der Summer bekommt nie eine hohe Spannung. Prüfe den Kondensator und ob der Summer an Pin 3 hängt.

## hint:stuck-on

Die Spannung am Summer fällt nie ab. Der Timer kippt nicht. Prüfe den Kondensator.

## deeper:passive-or-active

Ein passiver Summer ist nur eine Spule oder ein Kristall, der sich bewegt, wenn sich die Spannung ändert. Die Tonhöhe kommt vom Signal, also kann ein Summer viele Töne spielen. Ein aktiver Summer hat seinen eigenen Oszillator und spielt immer nur einen Ton. Ein passiver ist billiger herzustellen, und er braucht eine Signalquelle wie einen 555 oder tone() einer Platine.
