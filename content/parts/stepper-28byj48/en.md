<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **28BYJ-48 geared stepper motor** turns a small step at a time, so you can move its shaft to an exact angle. A gearbox inside makes about 2048 steps for one turn of the shaft.

It has five wires. Red is the common and goes to 5 V; the other four are its phases. A driver board such as the ULN2003 connects one phase at a time to ground. Switch them in the right order and the shaft steps round; in the wrong order it only jitters, and stepped too fast it skips steps.

It is often used for slow, exact movements: a pointer, a valve, a small turntable.
