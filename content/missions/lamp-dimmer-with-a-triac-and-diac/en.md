<!-- Mission 384. Words only: the circuit and checks are in lamp-dimmer-with-a-triac-and-diac.json. -->

## title

Lamp dimmer with a TRIAC and DIAC

## summary

Never work on real mains: this is a simulation. A TRIAC dims a mains lamp by switching it on part-way through each half of the wave.

## complete

Your dimmer works. The later the DIAC fires the TRIAC in each half-cycle, the less of the wave reaches the lamp, and the dimmer it glows.

## step:add-triac

Never work on real mains: this is a simulation. Add a **BT136** TRIAC. Its MT1 goes to the Mains supply’s neutral. Its MT2 goes to the lamp’s N terminal. Press **Run**: with nothing on its gate, the TRIAC stays off and the lamp is dark.

## step:add-diac

Add a **DB3** DIAC from the capacitor to the TRIAC’s gate. Press **Run**. Each half-cycle the capacitor charges to about 32 V, the DIAC breaks over, and the TRIAC fires. The lamp lights.

## step:dim

Select the pot and set its **Wiper** to 1. The capacitor now charges more slowly, so the TRIAC fires later in each half-cycle. The lamp dims.

## tip:dim

Select the pot and set **Wiper** to 1, then press **Run**.

## hint:needs-triac

Drag a **BT136** TRIAC from the **Parts** drawer.

## hint:mt1-not-to-neutral

The TRIAC’s MT1 must be wired to the Mains supply’s N terminal.

## hint:mt2-not-to-lamp

The TRIAC’s MT2 must be wired to the lamp’s N terminal.

## hint:lamp-on-too-soon

The lamp is lit before the DIAC is in. Check the TRIAC is in series with the lamp, not across it.

## hint:needs-diac

Drag a **DB3** DIAC from the **Parts** drawer.

## hint:diac-not-wired

The DIAC must join the capacitor to the TRIAC’s gate.

## hint:lamp-current

The lamp is not getting enough current yet.

## hint:lamp-dark

The lamp is dark. Check the DIAC joins the capacitor and the pot to the TRIAC’s gate.

## hint:lamp-too-bright

The lamp is still bright. Set the pot’s **Wiper** to 1.

## deeper:phase-angle

This is called **phase-angle** control. The TRIAC switches on part-way through each half-cycle and off again where the wave crosses zero. Light dimmers, fan speed controls and drill triggers all work this way.

## deeper:diac

The DIAC makes the firing sharp. It does nothing until about 32 V, then it snaps on and dumps the capacitor into the gate. That gives the TRIAC a strong kick in both halves of the wave.
