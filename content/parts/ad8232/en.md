<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **AD8232 heart monitor** is a small red board that measures the heart's electrical signal, an ECG (electrocardiogram). Three sticky pads on the skin, joined to its 3.5 mm socket, pick up a few thousandths of a volt; the AD8232 chip amplifies and filters them into a trace on its OUTPUT pin.

The trace shows each beat's shape: a small P wave, the tall, sharp R peak and a rounded T wave. Read OUTPUT with analogRead a few hundred times a second, or watch it in the Serial Plotter. LO+ and LO− go high when a pad comes off, so a Program can tell a loose pad from a flat line. Pulling SDN low puts it to sleep. It runs from 3.3 V.

It is for learning only, not for medical use.
