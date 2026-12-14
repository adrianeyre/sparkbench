<!-- Mission 155. Words only: the circuit and checks are in vfd-kitchen-timer.json. -->

## title

VFD kitchen timer

## summary

Old microwaves and car radios glow blue-green: that’s a vacuum fluorescent display. Light a single VFD tube from the board and count seconds.

## complete

The tube counts. Its thin filament, warmed by about 1 V, gives off electrons; they fly to whichever anodes the board holds HIGH, and the phosphor on them glows.

## step:add-tube

The board’s Program is loaded. Select the board to read it.

Add the **VFD tube**. Wire its first filament Pin **F** to **GND**, the grid **G** to **D9**, and the anodes **a**–**g** to **D2**–**D8**.

## step:add-filament

The filament needs about 1 V. Add an **82 Ω resistor** from the board’s **5V** to the other filament Pin **F**: it drops the rest. Straight on 5 V the thin filament would burn out.

## step:run-it

Press **Run**: the tube shows 0, then counts up each second.

## tip:run-it

Press **Run** and watch the tube.

## hint:needs-tube

Drag the **VFD tube** from the **Parts** drawer.

## hint:tube-not-wired

Wire **F** to **GND**, **G** to **D9**, and **a**–**g** to **D2**–**D8** in order.

## hint:filament-not-wired

Put an **82 Ω resistor** between the board’s **5V** and the tube’s second **F** Pin.

## hint:tube-dark

Nothing glows. Is the filament warm? Check the 82 Ω resistor to **5V**.

## deeper:how-it-glows

A VFD is a tiny vacuum tube. The grid is a fine mesh: held above the filament, it lets electrons through to the anodes; held below, it blocks them all. Multiplexing many digits switches their grids in turn.
