## title

Einen Melodie-Chip wählen

## summary

Ein Melodie-Chip speichert eine Melodie und spielt sie von allein. Der UM66 spielt Jingle Bells, und der UM3481 spielt die Ode an die Freude.

## complete

Dein Chip spielt seine Melodie. Er speichert das Lied im Inneren und schickt jeden Ton als schnelles Ein-Aus-Signal an den Piezo. Beide Chips brauchen nur drei Beinchen, also passen sie in eine Musikkarte. Sie laufen mit 3 V: Mehr als etwa 4,5 V würde sie beschädigen.

## step:add-chip

Die Batterie liefert 3 V, wie eine Knopfzelle in einer Karte. Füge einen **Melodie-Chip** hinzu. Die **Melodie-IC (UM3481)** spielt die Ode an die Freude. Die **Melodie-IC (UM66)** geht auch. Sein Beinchen VDD geht an + und sein Beinchen VSS an −.

## step:add-piezo

Füge eine **Piezoscheibe** vom OUT-Beinchen des Chips zur −-Schiene hinzu. Drücke **Start** und schalte den Ton an.

## hint:needs-chip

Ziehe eine **Melodie-IC** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:chip-power

Das VDD-Beinchen des Chips muss an die +-Schiene gehen.

## hint:chip-ground

Das VSS-Beinchen des Chips muss an die −-Schiene gehen.

## hint:needs-piezo

Ziehe eine **Piezoscheibe** aus der Schublade **Bauteile**.

## hint:piezo-not-on-out

Das +-Beinchen des Piezos muss mit dem OUT-Beinchen des Chips in einer Spalte liegen.

## hint:keep-running

Lass die Schaltung noch etwas länger laufen.

## hint:no-sound

Der Piezo bekommt kein Signal. Prüfe die Beinchen des Chips und das +-Beinchen des Piezos.

## hint:stuck-on

Die Spannung des Piezos sinkt nie. Prüfe, dass sein −-Beinchen an der −-Schiene liegt.

## deeper:same-chip-new-tune

Die beiden Chips sind derselbe Aufbau mit einer anderen eingebrannten Melodie. Der UM3481 spielt etwas schneller, mit etwa 180 Schlägen pro Minute. Jeder braucht etwa 0,1 mA, also kann eine Knopfzelle sie tagelang betreiben.
