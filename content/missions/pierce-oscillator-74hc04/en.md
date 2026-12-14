<!-- Mission 371. Words only: the circuit and checks are in pierce-oscillator-74hc04.json. -->

## title

Pierce oscillator with a 74HC04

## summary

A watch needs a beat that never drifts. Build the crystal oscillator inside every quartz watch from one inverter, a crystal, a resistor and two capacitors.

## complete

Your oscillator rings at exactly 32,768 times a second. The crystal only lets that one frequency through from the inverter’s output back to its input, so the circuit can only ring at that note. The resistor and capacitor smooth its square wave to about half the supply.

## step:add-crystal

The 74HC04 is powered, and its second inverter feeds a resistor and capacitor that smooth its output. Add the **Watch crystal** from the first inverter’s input (Pin 1) to its output (Pin 2).

## step:add-feedback

An inverter only amplifies when its input sits halfway. Add a **10 MΩ resistor** across the crystal, from Pin 1 to Pin 2: it holds the input there.

## step:add-load-capacitors

Add a **22 pF ceramic capacitor** from each end of the crystal to the − rail. Press **Run**: the smoothed output settles near 2.5 V, half way, because the inverter now switches up and down 32,768 times a second.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-crystal

Drag a **Watch crystal** from the **Parts** drawer onto the breadboard.

## hint:crystal-not-on-in

One leg of the crystal must share a strip with the chip’s Pin 1.

## hint:crystal-not-on-out

The crystal’s other leg must share a strip with the chip’s Pin 2.

## hint:needs-feedback

Drag a **Resistor** from the **Parts** drawer and set it to 10 MΩ.

## hint:feedback-not-across

The 10 MΩ resistor goes from Pin 1 to Pin 2, beside the crystal.

## hint:needs-load-capacitors

Add two **Ceramic capacitors**, one from each end of the crystal to −.

## hint:not-ringing

The output isn’t switching yet. Check the crystal, the 10 MΩ resistor and both 22 pF capacitors, then **Run** again. The Diagnosis panel says what is missing.

## deeper:why-32768

32,768 is 2 multiplied by itself 15 times. A chain of 15 flip-flops, each halving the beat, turns it into exactly one tick a second, which is what a watch needs.

## deeper:why-a-crystal

Quartz bends a tiny bit when a voltage is put across it, and makes a voltage when it bends. Cut to the right shape, it rings like a bell at one frequency and hardly any other, and that frequency barely changes with heat or age.
