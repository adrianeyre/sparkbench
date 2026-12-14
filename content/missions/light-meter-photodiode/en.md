<!-- Mission 359. Words only: the circuit and checks are in light-meter-photodiode.json. -->

## title

Light meter with a photodiode

## summary

A photographer needs to know how bright the studio is. Build a light meter from a BPW34 photodiode that prints the light level in lux.

## complete

The studio has a light meter. The photodiode is wired backwards, so almost no current flows in the dark. Light frees charges in it, and that current grows in step with the light. The 10 kΩ resistor turns the current into a voltage that analogRead can measure.

## step:add-photodiode

The board and its 10 kΩ resistor are ready. Add the **photodiode (BPW34)** backwards: its cathode (**K**) to the board’s **5V** pin and its anode (**A**) to **A0**. Press **Run** and open the **Serial monitor**: in a bright room it reads about 1000 lux.

## step:dim-the-studio

Turn the studio lights down: drag down on the photodiode until it gets about 100 lux. The reading falls to about a tenth.

## tip:dim-the-studio

Select the photodiode during the Run and drag down on it to dim its light.

## hint:needs-photodiode

Drag a **Photodiode (BPW34)** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cathode-not-on-5v

The photodiode’s cathode (**K**) must reach the board’s **5V** pin. It is wired backwards on purpose.

## hint:anode-not-on-a0

The photodiode’s anode (**A**) must reach **A0**, where the 10 kΩ resistor goes to −.

## hint:no-reading

A0 should be between 0.4 V and 1 V in bright light. Check the photodiode is the right way round: K to 5V, A to A0.

## hint:still-bright

A0 is still high. Drag down on the photodiode to dim its light.

## deeper:why-backwards

Forward biased, a photodiode is just a diode: the light makes no difference you can see. Reverse biased, only the charges that light frees can cross it, so its current is a clean measure of the light: about 70 µA at 1000 lux for a BPW34.

## deeper:fast-light

Photodiodes answer in nanoseconds, far faster than an LDR. That is why they read remote controls, fibre-optic links and laser rangefinders.
