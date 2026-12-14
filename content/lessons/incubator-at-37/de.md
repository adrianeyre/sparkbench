## title

Ein Brutkasten bei 37 °C

## summary

Eier müssen bei 37 °C bleiben, damit Küken schlüpfen. Ein Thermostat hält eine kleine Heizung genau dort.

## overview

Eine Henne sitzt auf ihren Eiern, um sie bei etwa 37 °C zu halten. Ein **Brutkasten** macht das mit einer Heizung und einem Thermostat.

Die Heizung ist klein: nur 100 W. Allein würde sie den Kasten auf 60 °C erwärmen, viel zu heiß. Das Thermostat schaltet sie knapp über 37 °C aus und knapp darunter wieder ein.

Auch die Schaltdifferenz des Thermostats ist klein, 1 °C, also bleiben die Eier höchstens ein Grad von 37 °C entfernt.

## components

- **Netzanschluss**: 230 V Wechselstrom.
- **Thermostat**: auf 37 °C eingestellt, mit 1 °C Schaltdifferenz.
- **Heizelement**: 100 W. Es wird schnell warm, dann hält das Thermostat es.

## circuit

Drücke **Start** und wähle das Heizelement aus. Es erwärmt sich auf 37 °C und bleibt dann nah daran.

Wähle das Thermostat aus und beobachte, wie seine Kontakte öffnen und schließen. Jedes Mal, wenn sie öffnen, kühlt die Heizung ein wenig ab. Jedes Mal, wenn sie schließen, wird sie wieder wärmer.

Vergrößere die **Schaltdifferenz** des Thermostats. Die Temperatur schwankt stärker, aber es klickt seltener.

## maths

Das Thermostat hält die Heizung zwischen:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Die Heizung hat {{ heater.power : W }}. Sie ist nur einen Teil jedes Zyklus an, also ist ihre mittlere Leistung kleiner.

## deeper:duty-cycle

Der Anteil der Zeit, in der die Heizung an ist, heißt Tastgrad. Bei 37 °C würde sie sich Richtung 60 °C erwärmen, kühlt aber Richtung 20 °C ab, also ist sie etwa 17 von 40 Teilen an: rund 40 % der Zeit. Die mittlere Leistung liegt dann bei etwa 40 W. Bessere Brutkästen nutzen einen Proportionalregler, der die Leistung gleichmäßig einstellt, statt an und aus zu klicken.
