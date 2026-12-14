<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **pulse sensor** is a small round disc with a green LED and a light sensor side by side. Press a fingertip on it and the green light shines into the skin; with every heartbeat the blood in the finger swells a little and soaks up more light, so less comes back to the sensor.

Its signal wire (S) gives an analog voltage that sits at half the supply with nothing on it, and rises and falls by about a third of the supply once a finger is there: a quick rise at each beat, a slower fall and a small bump (the dicrotic notch) as the heart valve closes. It is wired with three leads: S, + (3 to 5 V) and −. Read S with analogRead about 50 times a second and count the peaks to work out beats per minute.

It suits heart-rate monitors and fitness projects. It is for learning only, not for medical use.
