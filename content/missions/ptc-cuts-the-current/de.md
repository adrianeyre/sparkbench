## title

Ein PTC drosselt den Strom

## summary

Ein PTC-Thermistor macht das Gegenteil eines NTC: Er wird beim Erwärmen widerstandsfähiger. Nutze ihn, um eine LED zu schützen.

## complete

Dein Schutz funktioniert. Ein kalter PTC hat nur 1 kΩ, also zieht die LED etwa 5 mA. Wenn sich der PTC auf 100 °C erwärmt, steigt sein Widerstand auf über 5 kΩ, und der Strom fällt auf etwa 1 mA. So schützt ein PTC einen Stromkreis: mehr Wärme bedeutet weniger Strom, also kühlt er wieder ab.

## step:add-ptc

Füge einen **PTC-Thermistor** hinzu. Ein Beinchen geht an den roten Draht und das andere an den 470-Ω-Widerstand. Drücke **Start**. Er ist kalt, also leuchtet die LED.

## step:heat-it

Wähle den PTC aus und erhöhe die **Temperatur** auf 100 °C. Sein Widerstand steigt, also fällt der LED-Strom unter 2 mA.

## tip:heat-it

Wähle den PTC-Thermistor aus und schiebe dann die **Temperatur** nach oben, während die Schaltung läuft.

## hint:needs-ptc

Ziehe einen **PTC-Thermistor** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:ptc-not-in-loop

Der PTC, der Widerstand und die LED müssen eine Schleife vom roten Draht zum schwarzen Draht bilden.

## hint:led-glow

Der LED-Strom stimmt noch nicht.

## hint:led-dim

Die LED ist schwach oder dunkel. Prüfe, ob der PTC in der Schleife sitzt und kein Draht ist.

## hint:led-weak

Der LED-Strom ist noch nicht niedrig genug.

## hint:ptc-still-cool

Der Strom ist noch hoch. Wähle den PTC aus und erhöhe die **Temperatur** auf 100 °C.

## deeper:ptc-fuse

Viele PTC-Bauteile sind rückstellbare Sicherungen. Zu viel Strom erwärmt sie, ihr Widerstand springt hoch, und der Strom sinkt auf ein Rinnsal. Verschwindet der Fehler und kühlt das Bauteil ab, funktioniert es wieder. Der simulierte PTC hier steigt von 1 kΩ bei 25 °C auf etwa 5 kΩ bei 100 °C.
