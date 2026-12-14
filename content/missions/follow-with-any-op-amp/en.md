<!-- Mission 309. Words only: the circuit and checks are in follow-with-any-op-amp.json. -->

## title

Follow with any op-amp

## summary

Many single op-amps do the same job. Use any of them to copy a knob’s voltage and light an LED.

## complete

Your follower works. The op-amp copies the knob’s voltage to its output, and the LED takes its current from the op-amp, not from the knob. A 741, a TL071, an OP07 or a CA3140 would all do this job.

## step:add-op-amp

Add a single **op-amp**. The classic **741** is a good start. A **TL071**, **OP07** or **CA3140** will do too. Its + input goes by the knob’s middle leg. Then add a **Wire** from its output to its − input. That is **feedback**. Press **Run**. The output copies the knob: about 4.5 V.

## step:add-led

Add an **LED** from the 330 Ω resistor to the black wire. Its long leg faces the resistor. Select the knob and set **Knob position** to 0.7. Press **Run**. The output still copies the knob, and the LED lights.

## hint:needs-op-amp

Drag a single op-amp from the **Parts** drawer. A 741 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

The op-amp’s + supply Pin must share a column with the red wire. Its − supply Pin goes to the black wire.

## hint:input-not-on-knob

The op-amp’s + input must share a column with the knob’s middle leg, the wiper.

## hint:no-feedback

Join the op-amp’s output to its − input with a Wire.

## hint:output-wrong

The output is not copying the knob. Check the feedback Wire, and that **Knob position** is in the middle.

## hint:led-not-on-output

The resistor and the LED must make a chain from the op-amp’s output to the black wire. The LED’s long leg faces the resistor.

## hint:output-sags

The output is not about 6.3 V. Set the knob’s **Knob position** to 0.7, and check the LED is not joined straight to the knob.

## hint:led-current

The LED is not doing what it should yet.

## hint:led-dim

The LED is dim. Turn the knob up to 0.7 and press **Run**.

## deeper:single-chips

These chips all have one op-amp inside and the same legs. They differ inside. The 741 is the old classic. The TL071 and CA3140 have very high input resistance, so they hardly load the knob at all. The OP07 is made for tiny errors, so it stays accurate. For one LED and a knob, any of them works.
