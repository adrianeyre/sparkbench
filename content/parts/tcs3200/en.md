<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TCS3200** is a colour sensor that answers with a square wave on its OUT pin. The brighter the light through the chosen filter, the higher the frequency. A board measures it with `pulseIn`, and you can watch it on an oscilloscope.

Pins S2 and S3 pick the filter: both low for red, low and high for blue, high and low for clear (no filter), both high for green. Pins S0 and S1 scale the frequency: both low switches the output off, then 2%, 20% or 100% of full speed. OE low turns the output on.

It sits on a square board with the sensor chip in the middle and four white LEDs round it, which light what is in front. It suits colour sorting machines and line followers that tell colours apart.
