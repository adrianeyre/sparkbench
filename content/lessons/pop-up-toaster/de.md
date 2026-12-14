## title

Der Toaster, der hochspringt

## summary

Eine Abschaltung schaltet den Toaster einmal aus, wenn der Toast fertig ist, und bleibt aus.

## overview

Ein Toaster hält deinen Toast nicht warm. Er erhitzt ihn einmal, hört dann auf und lässt den Toast hochspringen.

Sein Schalter ist also eine **Abschaltung**, kein normales Thermostat. Sie öffnet einmal, wenn es heiß genug ist, und bleibt dann offen. Sie schließt nicht wieder, wenn der Toaster abkühlt. Für die nächste Scheibe musst du den Hebel wieder herunterdrücken.

Wasserkocher funktionieren genauso. Dampf trifft eine Bimetallscheibe, die umspringt und den Wasserkocher ausschaltet.

## components

- **Netzanschluss**: 230 V Wechselstrom.
- **Thermostat**: Seine **Funktion** ist auf **Einmal abschalten** gestellt, bei 150 °C.
- **Heizelement**: 1000 W. Allein würde es 250 °C erreichen.

## circuit

Drücke **Start** und wähle das Heizelement aus. Es heizt sich schnell auf.

Bei 150 °C öffnet die Abschaltung. Das Element beginnt abzukühlen, und die Abschaltung bleibt offen, selbst wenn es wieder kalt ist. Wähle das Thermostat aus, um seine Kontakte zu sehen.

Drücke wieder **Start** für die nächste Scheibe.

## maths

Bliebe das Element an, würde es {{ heater.maxTemperature : °C }} erreichen. Es schaltet bei {{ thermostat.setTemperature : °C }} ab. Die Zeit dafür ist:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Mit einer Aufheizzeit τ von {{ heater.warmUpTime : s }} sind das etwa {{ heater.warmUpTime * 0.83 : s }}. Stelle die Solltemperatur höher für dunkleren Toast.

## deeper:real-toasters

Viele echte Toaster nutzen einen Zeitgeber statt eines Thermostats. Ein kleiner Kondensator lädt sich über einen Widerstand auf; erreicht er eine bestimmte Spannung, lässt ein Elektromagnet den Hebel los, und der Toast springt hoch. Der Bräunungsregler ändert den Widerstand und damit die Zeit. Alte Toaster nutzten einen Bimetallstreifen mit eigener kleiner Heizung.
