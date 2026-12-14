## title

Flip-flops set and cleared

## summary

A flip-flop’s PRE and CLR Pins force its output without any clock. Predict the result.

## question:d-hct74-preset

On a 74HCT74, the PRE input (Pin 4) is held low. This forces Q (Pin 5) high. What voltage is at Q, with a 10 kΩ load?

## explain:d-hct74-preset

PRE is an active-low input: pulling it low sets Q high, whatever the clock and D are. Q sits at about 5 V.

## question:d-ls74-clear

On a 74LS74, the CLR input (Pin 1) is held low. This forces Q low, so Q̄ (Pin 6) goes high. What current flows in a 1 kΩ load on Q̄?

## explain:d-ls74-clear

CLR is active-low: pulling it low clears Q, so Q̄ is high. The 74LS output acts like 100 Ω in series with 5 V: 5 V ÷ 1100 Ω is about 4.5 mA.

## question:jk-hct112-clear

On a 74HCT112, the CLR input (Pin 15) is held low. This forces Q low, so Q̄ (Pin 6) goes high. What voltage is at Q̄, with a 10 kΩ load?

## explain:jk-hct112-clear

CLR is active-low. It clears Q, so Q̄ is high: about 5 V.

## question:jk-ls112-preset

On a 74LS112, the PRE input (Pin 4) is held low. This forces Q (Pin 5) high. What current flows in a 1 kΩ load on Q?

## explain:jk-ls112-preset

PRE is active-low: it sets Q high. The 74LS output acts like 100 Ω in series with 5 V, so the current is about 5 V ÷ 1100 Ω, 4.5 mA.
