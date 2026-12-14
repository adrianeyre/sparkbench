## title

Ein Relais wählen

## summary

Ein Relais ist ein Schalter, der von einem Magneten betätigt wird. Seine Spule braucht die richtige Spannung: 3, 5, 12 oder 24 V.

## complete

Die Spule hat das Relais umgelegt, und die Kontakte ließen die LED leuchten. Ein Relais mit 3 V, 5 V, 12 V oder 24 V funktioniert, aber jedes braucht eine Versorgung, die zu seiner Spule passt. Spule und Kontakte sind nicht verbunden, also kann ein kleiner Stromkreis einen anderen schalten.

## step:add-relay

Eine grüne LED mit einem 1-kΩ-Widerstand ist auf dem Board. Füge ein **Relais** hinzu. Sein Pin **C1** geht an den roten Draht und sein Pin **C2** an den schwarzen Draht. Sein Pin **COM** geht an den roten Draht und sein Pin **NO** an den Widerstand. Nimm das **12-V-Relais** oder ein anderes: **3 V**, **5 V** oder **24 V**.

## step:match-coil

Wähle die **Gleichspannungsquelle** aus und stelle ihre **Spannung** passend zur Spule des Relais ein: 12 V für das 12-V-Relais. Drücke **Start**. Das Relais klickt um, und die LED leuchtet.

## tip:match-coil

Wähle die **Gleichspannungsquelle** aus und stelle ihre **Spannung** passend zur Spule des Relais ein. Drücke **Start**.

## hint:needs-relay

Ziehe ein Relais aus der Schublade **Bauteile** auf das Board.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:coil1-not-to-plus

Pin C1 des Relais muss mit dem roten Draht in einer Spalte liegen.

## hint:coil2-not-to-minus

Pin C2 des Relais muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:com-not-to-plus

Pin COM des Relais muss mit dem roten Draht in einer Spalte liegen.

## hint:no-not-to-lamp

Pin NO des Relais muss mit dem freien Beinchen des Widerstands in einer Spalte liegen.

## hint:coil-current

Der Spulenstrom stimmt noch nicht.

## hint:coil-weak

Durch die Spule fließt kaum Strom. Liegt die Spule über dem roten und dem schwarzen Draht?

## hint:lamp-current

Der LED-Strom stimmt noch nicht.

## hint:lamp-dark

Die LED ist dunkel, also hat das Relais nicht umgeschaltet. Stelle die Spannung der **Gleichspannungsquelle** passend zur Spule des Relais ein.

## deeper:coil-voltages

Die Spule eines Relais verhält sich wie ein Widerstand. Eine 5-V-Relaisspule hat etwa 70 Ω und nimmt bei 5 V etwa 70 mA auf. Eine 12-V-Spule hat etwa 400 Ω und nimmt 30 mA auf. Eine 24-V-Spule hat etwa 1600 Ω und nimmt 15 mA auf. Ein Relais braucht etwa drei Viertel seiner Spulenspannung zum Anziehen und lässt bei etwa einem Zehntel los.
