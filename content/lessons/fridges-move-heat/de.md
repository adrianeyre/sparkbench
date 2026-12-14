## title

Wie ein Kühlschrank Wärme bewegt

## summary

Ein Kühlschrank pumpt Wärme aus dem Kasten. Sein Thermostat lässt die Pumpe laufen, solange es innen zu warm ist.

## overview

Ein Kühlschrank macht keine Kälte. Er **bewegt Wärme**. Eine Pumpe, der **Kompressor**, drückt ein besonderes Gas durch einen Kreis aus Rohren.

Im Kühlschrank dehnt sich das Gas aus und wird kalt, also nimmt es Wärme auf. Draußen, an der Rückseite, presst der Kompressor es zusammen, und es wird heiß, also gibt es die Wärme ab. Darum fühlt sich die Rückseite eines Kühlschranks warm an.

Eine **Klimaanlage** ist dieselbe Maschine: Sie bewegt Wärme aus deinem Zimmer nach draußen.

Das Thermostat eines Kühlschranks arbeitet andersherum als das einer Heizung. Es schließt, wenn es **zu warm** ist, damit der Kompressor läuft, und öffnet, wenn es kalt genug ist.

## components

- **Netzanschluss**: 230 V Wechselstrom.
- **Thermostat**: Seine **Funktion** ist **Kühl halten**, eingestellt auf 4 °C. Seine **Temperatur** ist die Luft im Kühlschrank.
- **Lampe**: Sie leuchtet, solange der Kompressor laufen würde.

## circuit

Drücke **Start**. Der Kühlschrank hat noch Raumtemperatur, also ist das Thermostat geschlossen, und die Lampe ist an: Der Kompressor läuft.

Wähle das Thermostat aus und schiebe seine **Temperatur** auf 2 °C herunter. Die Kontakte öffnen, und die Lampe geht aus: Der Kompressor stoppt. Schiebe sie auf 6 °C hoch, und er startet wieder.

## maths

Das Thermostat startet den Kompressor bei:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

und stoppt ihn bei:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Ein Kühlschrank ist eine Wärmepumpe. Wärme zu bewegen braucht weniger Energie, als sie zu erzeugen: Eine gute Wärmepumpe bewegt 3 oder 4 Joule Wärme für jedes Joule Strom. Andersherum betrieben kann dieselbe Maschine ein Haus heizen, indem sie Wärme aus der kalten Luft oder dem Boden draußen holt. Dieses Verhältnis heißt Leistungszahl.
