## title

References and inverters

## summary

Predict the voltage a TL431 holds and the negative voltage an ICL7660 makes.

## question:tl431-divider

A TL431 has two 10 kΩ resistors from its cathode to REF and from REF to its anode. What voltage is across the TL431?

## explain:tl431-divider

The TL431 holds REF at 2.5 V. The two equal resistors halve the cathode voltage to make that, so the cathode sits at 5 V.

## question:tl431-ref-to-cathode

A TL431 has its REF pin joined straight to its cathode, fed from 9 V through 470 Ω. What voltage is across the TL431?

## explain:tl431-ref-to-cathode

With REF on the cathode, the TL431 lets through just enough current to hold its cathode at REF’s 2.5 V.

## question:tl431-seven-and-a-half

A TL431 has 20 kΩ from its cathode to REF and 10 kΩ from REF to its anode. What voltage is across the TL431?

## explain:tl431-seven-and-a-half

REF must sit at 2.5 V. The 10 kΩ has a third of the cathode voltage across it, so the cathode sits at 3 × 2.5 V = 7.5 V.

## question:icl7660-output

An ICL7660 runs from 5 V with almost no load. How far below the − rail is its VOUT, across the 100 kΩ?

## explain:icl7660-output

It flips a charged capacitor upside down onto its output, so VOUT sits about as far below the − rail as the supply is above it: about 5 V.
